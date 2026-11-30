import type { IncomingMessage, ServerResponse } from 'http';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => VercelResponse;
}

interface IncomingChatMessage {
  role: 'user' | 'model';
  text: string;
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

async function readRequestBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body);
      } catch {
        return null;
      }
    }
    return req.body;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function sanitizeMessages(raw: unknown): IncomingChatMessage[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;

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

  return valid[valid.length - 1]?.role === 'user' ? valid : null;
}

function sanitizeSessionId(raw: unknown): string {
  if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    if (cleaned.length >= 4) return cleaned;
  }
  return `kedai-kopi-${Date.now()}`;
}

function extractReplyFromUnknown(data: unknown, depth = 0): string | null {
  if (depth > 4 || data === null || data === undefined) return null;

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
    for (const key of [
      'reply',
      'output',
      'response',
      'answer',
      'message',
      'text',
      'content',
      'result',
    ]) {
      if (key in record) {
        const found = extractReplyFromUnknown(record[key], depth + 1);
        if (found) return found;
      }
    }
    for (const key of ['data', 'json', 'body', 'payload']) {
      if (key in record) {
        const found = extractReplyFromUnknown(record[key], depth + 1);
        if (found) return found;
      }
    }
  }

  return null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Metode tidak diizinkan. Gunakan POST.' });
  }

  const payload = await readRequestBody(req);
  const payloadObj =
    payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : null;

  const messages = sanitizeMessages(payloadObj?.messages);
  if (!messages) {
    return res.status(400).json({
      error:
        'Pesan tidak valid. Mohon masukkan pertanyaan yang jelas (maksimal 1000 karakter).',
    });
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
          return res.status(502).json({
            error:
              'Webhook n8n belum aktif (404). Klik tombol "Execute workflow" di canvas n8n (untuk mode test) atau aktifkan tombol Active (untuk mode produksi).',
          });
        }

        const upstreamMessage =
          parsedJson && typeof parsedJson === 'object' && 'message' in parsedJson
            ? String((parsedJson as { message?: unknown }).message ?? '').trim()
            : '';

        if (upstreamMessage.toLowerCase().includes('error in workflow')) {
          return res.status(502).json({
            error:
              'Workflow n8n mengalami error internal ("Error in workflow"). Periksa tab Executions atau canvas n8n untuk melihat node yang gagal.',
          });
        }

        return res.status(response.status >= 500 ? 502 : response.status).json({
          error:
            upstreamMessage ||
            `Webhook n8n mengembalikan status ${response.status}. Silakan periksa eksekusi workflow Anda.`,
        });
      }

      const replyText =
        parsedJson !== null
          ? extractReplyFromUnknown(parsedJson)
          : rawBody.trim() || null;

      if (!replyText) {
        return res.status(502).json({
          error:
            'Webhook n8n berhasil merespons, tetapi tidak ditemukan teks balasan. Pastikan node Respond to Webhook mengembalikan field "reply", "output", "message", atau "text".',
        });
      }

      return res.status(200).json({ reply: replyText });
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return res.status(504).json({
          error:
            'Webhook n8n terlalu lama merespons. Silakan coba kirim ulang pesan Anda.',
        });
      }

      if (hasFallback) {
        continue;
      }

      return res.status(502).json({
        error:
          'Tidak dapat terhubung ke server webhook n8n. Pastikan server n8n aktif dan dapat diakses.',
      });
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return res.status(502).json({
    error: 'Gagal menghubungi webhook n8n. Silakan coba lagi.',
  });
}
