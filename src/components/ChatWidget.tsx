import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  MessageSquare,
  Plus,
  RotateCcw,
  Send,
  ShoppingBag,
  X,
} from 'lucide-react';
import { businessConfig } from '../config/business';
import { MenuItem } from '../types';
import { formatRupiah } from '../utils/format';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

interface ChatWidgetProps {
  hidden?: boolean;
  menuItems: MenuItem[];
  onAddMenuItem: (menu: MenuItem) => void;
  getItemQuantity: (menuId: number) => number;
  onOpenCart: () => void;
  totalCartItems: number;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text: `Halo! Selamat datang di ${businessConfig.namaBisnis}. Ada yang bisa saya bantu seputar menu kopi, harga, lokasi di Jeulingke, atau cara pemesanan online?`,
};

const QUICK_PROMPTS = [
  'Rekomendasi kopi yang creamy?',
  'Menu paling terjangkau apa saja?',
  'Bagaimana cara pesan delivery?',
] as const;

function renderFormattedText(text: string) {
  const segments = text.split(/(\*\*[^*]+\*\*)/g);
  return segments.map((segment, index) => {
    if (segment.startsWith('**') && segment.endsWith('**') && segment.length > 4) {
      return (
        <strong key={index} className="font-semibold">
          {segment.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{segment}</span>;
  });
}

function findMentionedMenus(text: string, catalog: MenuItem[]): MenuItem[] {
  const lower = text.toLowerCase();
  const matched: MenuItem[] = [];

  for (const item of catalog) {
    if (lower.includes(item.nama_menu.toLowerCase())) {
      matched.push(item);
    }
  }

  return matched.slice(0, 3);
}

function createSessionId(): string {
  return `kedai-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ChatWidget({
  hidden = false,
  menuItems,
  onAddMenuItem,
  getItemQuantity,
  onOpenCart,
  totalCartItems,
}: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string>(() => createSessionId());
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (hidden) return null;

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyForApi = [...messages, userMessage]
      .filter((msg) => msg.id !== 'welcome' && !msg.isError)
      .map((msg) => ({ role: msg.role, text: msg.text }));

    setMessages((prev) => [...prev.filter((msg) => !msg.isError), userMessage]);
    setInputValue('');
    setLastFailedPrompt(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          messages: historyForApi,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        const errorText =
          data.error ||
          `Maaf, server mengembalikan status ${response.status}. Silakan coba lagi atau periksa log server/n8n.`;
        setLastFailedPrompt(trimmed);
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'model',
            text: errorText,
            isError: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: 'model',
          text: data.reply as string,
        },
      ]);
    } catch {
      setLastFailedPrompt(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'model',
          text: 'Koneksi ke server terputus. Periksa jaringan Anda lalu coba kirim ulang.',
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(inputValue);
  };

  const handleRetry = () => {
    if (!lastFailedPrompt || isLoading) return;
    setMessages((prev) => {
      const withoutError = prev.filter((msg) => !msg.isError);
      // Hapus pesan user terakhir yang gagal agar tidak dobel saat dikirim ulang
      const last = withoutError[withoutError.length - 1];
      if (last && last.role === 'user' && last.text === lastFailedPrompt) {
        return withoutError.slice(0, -1);
      }
      return withoutError;
    });
    void sendMessage(lastFailedPrompt);
  };

  const handleResetChat = () => {
    if (isLoading) return;
    setSessionId(createSessionId());
    setMessages([WELCOME_MESSAGE]);
    setLastFailedPrompt(null);
    setInputValue('');
  };

  const showQuickPrompts = messages.length === 1 && !isLoading;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Chat Panel */}
      {isOpen && (
        <section
          role="dialog"
          aria-label={`Asisten ${businessConfig.namaBisnis}`}
          className="mb-3 flex h-[min(540px,76vh)] w-[calc(100vw-2.5rem)] max-w-[390px] flex-col overflow-hidden rounded-xl border border-[#1C1512]/15 bg-[#FCFAF7] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-[#1C1512] px-4 py-3.5 text-[#FCFAF7]">
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold leading-tight tracking-tight">
                Asisten {businessConfig.namaBisnis}
              </h2>
              <p className="mt-0.5 text-xs text-[#C7B8A8]">
                Tanya menu, rekomendasi rasa &amp; cara pesan
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleResetChat}
                  aria-label="Mulai ulang percakapan"
                  title="Mulai ulang percakapan"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#C7B8A8] transition-colors hover:bg-[#FCFAF7]/10 hover:text-[#FCFAF7] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup jendela chat"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#C7B8A8] transition-colors hover:bg-[#FCFAF7]/10 hover:text-[#FCFAF7] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages Feed */}
          <div
            ref={scrollContainerRef}
            className="flex-1 space-y-3.5 overflow-y-auto bg-[#F3ECE2]/45 px-4 py-4"
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const mentionedMenus =
                !isUser && !msg.isError && msg.id !== 'welcome'
                  ? findMentionedMenus(msg.text, menuItems)
                  : [];

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[86%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-[#4A2E1F] text-[#FCFAF7]'
                        : msg.isError
                          ? 'border border-[#9E2A2B]/30 bg-[#FFF5F5] text-[#7A1F20]'
                          : 'border border-[#1C1512]/10 bg-[#FFFFFF] text-[#1C1512]'
                    }`}
                  >
                    {msg.isError && (
                      <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#9E2A2B]">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Gagal mengirim pesan</span>
                      </span>
                    )}
                    {renderFormattedText(msg.text)}
                  </div>

                  {/* Retry action on error */}
                  {msg.isError && lastFailedPrompt && (
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="mt-1.5 text-xs font-medium text-[#4A2E1F] underline underline-offset-2 hover:text-[#1C1512] cursor-pointer"
                    >
                      Coba kirim ulang
                    </button>
                  )}

                  {/* Quick-Add Buttons for Official Menus Mentioned in Reply */}
                  {mentionedMenus.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5 max-w-[92%]">
                      {mentionedMenus.map((menu) => {
                        const qty = getItemQuantity(menu.id);
                        return (
                          <button
                            key={menu.id}
                            type="button"
                            onClick={() => onAddMenuItem(menu)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#4A2E1F]/25 bg-[#FCFAF7] px-2.5 py-1.5 text-xs font-medium text-[#4A2E1F] transition-colors hover:bg-[#4A2E1F] hover:text-[#FCFAF7] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              {menu.nama_menu} · {formatRupiah(menu.harga)}
                              {qty > 0 ? ` (${qty})` : ''}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Starter Prompt Buttons */}
            {showQuickPrompts && (
              <div className="pt-1">
                <p className="mb-2 text-xs text-[#66584E]">Pertanyaan cepat:</p>
                <div className="flex flex-col gap-1.5">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="w-fit rounded-lg border border-[#1C1512]/15 bg-[#FCFAF7] px-3 py-2 text-left text-xs font-medium text-[#1C1512] transition-colors hover:border-[#4A2E1F] hover:bg-[#EFE7DA] cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="flex items-start" aria-live="polite">
                <div className="rounded-xl border border-[#1C1512]/10 bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#66584E]">
                  Menyiapkan balasan...
                </div>
              </div>
            )}
          </div>

          {/* Optional Cart Shortcut when user has items */}
          {totalCartItems > 0 && (
            <div className="flex items-center justify-between border-t border-[#1C1512]/10 bg-[#F3ECE2]/80 px-4 py-2 text-xs">
              <span className="text-[#5A4C43]">
                Keranjang Anda: <strong className="text-[#1C1512] tabular-nums">{totalCartItems} item</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenCart();
                }}
                className="inline-flex items-center gap-1 font-semibold text-[#4A2E1F] hover:underline cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lanjut Pesan</span>
              </button>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#1C1512]/10 bg-[#FCFAF7] p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Tulis pertanyaan tentang menu..."
              aria-label="Tulis pertanyaan Anda"
              maxLength={1000}
              disabled={isLoading}
              className="flex-1 rounded-lg border border-[#1C1512]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1C1512] placeholder:text-[#8C7A6E] transition-colors focus:border-[#4A2E1F] focus:outline-none focus:ring-2 focus:ring-[#4A2E1F]/20 disabled:opacity-60 min-h-[42px]"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              aria-label="Kirim pesan"
              className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg bg-[#4A2E1F] text-[#FCFAF7] transition-colors hover:bg-[#352015] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F]"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Compact Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Tutup asisten chat' : `Buka asisten ${businessConfig.namaBisnis}`}
        aria-expanded={isOpen}
        className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-[#1C1512] px-4 text-sm font-semibold text-[#FCFAF7] shadow-lg transition-all duration-150 hover:bg-[#352015] active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2E1F] focus-visible:ring-offset-2"
      >
        {isOpen ? (
          <>
            <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Tutup Chat</span>
          </>
        ) : (
          <>
            <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Tanya Kopi</span>
          </>
        )}
      </button>
    </div>
  );
}
