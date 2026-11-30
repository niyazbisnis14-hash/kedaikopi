export interface IncomingChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface ChatHandlerResult {
  status: number;
  body: {
    reply?: string;
    error?: string;
  };
}

const DEFAULT_N8N_TEST_WEBHOOK_URL =
  'https://otomasi-n8n.8jxfxb.easypanel.host/webhook-test/landbot-webhook';
const DEFAULT_N8N_PROD_WEBHOOK_URL =
  'https://otomasi-n8n.8jxfxb.easypanel.host/webhook/landbot-webhook';

const MAX_HISTORY_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 1000;
const WEBHOOK_TIMEOUT_MS = 25000;

function getWebhookCandidates(): string[] {
  const fromEnv = process.env.N8N_WEBHOOK_URL?.trim();
  if (fromEnv) {
    return [fromEnv];
  }
  return [DEFAULT_N8N_TEST_WEBHOOK_URL, DEFAULT_N8N_PROD_WEBHOOK_URL];
}

function sanitizeMessages(raw: unknown): IncomingChatMessage[] | null {
  if (!Array.isArray(raw) || raw.length === 0) {
    return null;
  }

  const trimmed = raw.slice(-MAX_HISTORY_MESSAGES);
  const valid: IncomingChatMessage[] = [];

  for (const item of trimmed) {
    if (!item || typeof item !== 'object') return null;
    const role = (item as { role?: unknown }).role;
    const text = (item as { text?: unknown }).text;

    if ((role !== 'user' && role !== 'model') || typeof text !== 'string') {
      return null;
    }

    const cleanedText = text.trim();
    if (!cleanedText || cleanedText.length > MAX_MESSAGE_LENGTH) {
      return null;
    }

    valid.push({ role, text: cleanedText });
  }

  if (valid[valid.length - 1]?.role !== 'user') {
    return null;
  }

  return valid;
}

function sanitizeSessionId(raw: unknown): string {
  if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    if (cleaned.length >= 4) {
      return cleaned;
    }
  }
  return `kedai-kopi-${Date.now()}`;
}

function extractReplyFromUnknown(data: unknown, depth = 0): string | null {
  if (depth > 4 || data === null || data === undefined) {
    return null;
  }

  if (typeof data === 'string') {
    const trimmed = data.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(data)) {
    for (const item of data) {
      const found = extractReplyFromUnknown(item, depth + 1);
      if (found) return found;
    }
    return null;
  }

  if (typeof data === 'object') {
    const record = data as Record<string, unknown>;
    const preferredKeys = [
      'reply',
      'output',
      'response',
      'answer',
      'message',
      'text',
      'content',
      'result',
    ];

    for (const key of preferredKeys) {
      if (key in record) {
        const found = extractReplyFromUnknown(record[key], depth + 1);
        if (found) return found;
      }
    }

    const wrapperKeys = ['data', 'json', 'body', 'payload'];
    for (const key of wrapperKeys) {
      if (key in record) {
        const found = extractReplyFromUnknown(record[key], depth + 1);
        if (found) return found;
      }
    }
  }

  return null;
}

export async function handleChatRequest(payload: unknown): Promise<ChatHandlerResult> {
  const payloadObj =
    payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : null;

  const messages = sanitizeMessages(payloadObj?.messages);
  if (!messages) {
    return {
      status: 400,
      body: {
        error:
          'Pesan tidak valid. Mohon masukkan pertanyaan yang jelas (maksimal 1000 karakter).',
      },
    };
  }

  const latestUserMessage = messages[messages.length - 1].text;
  const sessionId = sanitizeSessionId(payloadObj?.sessionId);
  const webhookUrls = getWebhookCandidates();
  const requestBody = JSON.stringify({
    message: latestUserMessage,
    chatInput: latestUserMessage,
    text: latestUserMessage,
    question: latestUserMessage,
    pesan: latestUserMessage,
    input: latestUserMessage,
    sessionId,
    session_id: sessionId,
    chat_id: sessionId,
    user_id: sessionId,
    customer: {
      id: sessionId,
      name: 'Pelanggan Website',
    },
    history: messages,
    source: 'kedai-kopi-web',
  });

  for (let i = 0; i < webhookUrls.length; i++) {
    const webhookUrl = webhookUrls[i];
    const hasFallback = i < webhookUrls.length - 1;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS);

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/plain, */*',
        },
        body: requestBody,
        signal: controller.signal,
      });

      const rawBody = await response.text();
      let parsedJson: unknown = null;
      if (rawBody.trim()) {
        try {
          parsedJson = JSON.parse(rawBody);
        } catch {
          parsedJson = null;
        }
      }

      if (!response.ok) {
        if (response.status === 404 && hasFallback) {
          continue;
        }

        if (response.status === 404) {
          return {
            status: 502,
            body: {
              error:
                'Webhook n8n belum aktif (404). Klik tombol "Execute workflow" di canvas n8n (untuk mode test) atau aktifkan tombol Active (untuk mode produksi).',
            },
          };
        }

        const upstreamMessage =
          parsedJson && typeof parsedJson === 'object' && 'message' in parsedJson
            ? String((parsedJson as { message?: unknown }).message ?? '').trim()
            : '';

        if (upstreamMessage.toLowerCase().includes('error in workflow')) {
          return {
            status: 502,
            body: {
              error:
                'Workflow n8n mengalami error internal ("Error in workflow"). Periksa tab Executions atau canvas n8n untuk melihat node yang gagal.',
            },
          };
        }

        return {
          status: response.status >= 500 ? 502 : response.status,
          body: {
            error:
              upstreamMessage ||
              `Webhook n8n mengembalikan status ${response.status}. Silakan periksa eksekusi workflow Anda.`,
          },
        };
      }

      const replyText =
        parsedJson !== null
          ? extractReplyFromUnknown(parsedJson)
          : rawBody.trim() || null;

      if (!replyText) {
        return {
          status: 502,
          body: {
            error:
              'Webhook n8n berhasil merespons, tetapi tidak ditemukan teks balasan. Pastikan node Respond to Webhook mengembalikan field "reply", "output", "message", atau "text".',
          },
        };
      }

      return {
        status: 200,
        body: { reply: replyText },
      };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return {
          status: 504,
          body: {
            error:
              'Webhook n8n terlalu lama merespons. Silakan coba kirim ulang pesan Anda.',
          },
        };
      }

      if (hasFallback) {
        continue;
      }

      return {
        status: 502,
        body: {
          error:
            'Tidak dapat terhubung ke server webhook n8n. Pastikan server n8n aktif dan dapat diakses.',
        },
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return {
    status: 502,
    body: {
      error: 'Gagal menghubungi webhook n8n. Silakan coba lagi.',
    },
  };
}
