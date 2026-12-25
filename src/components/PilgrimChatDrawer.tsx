"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ExternalLink,
  LocateFixed,
  MapPin,
  MessageCircle,
  Send,
  X,
} from "lucide-react";
import { playChatNotificationChime } from "@/lib/chat-notify";
import type { ChatMessage, ChatMessageKind, ChatThreadSummary } from "@/types/chat";
import type { LocationSource } from "@/types/tracking";

const PILGRIM_QUICK_REPLIES = [
  "Saya di dekat pintu...",
  "Baterai hampir habis",
  "Butuh kursi roda",
  "Sudah ketemu rombongan",
];

interface PilgrimChatDrawerProps {
  pilgrimId: string;
  pilgrimSecret: string;
  pilgrimName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAcquireLocation: () => Promise<{
    lat: number | null;
    lng: number | null;
    source: LocationSource;
  }>;
  currentFloor: string;
  currentBuilding: string;
  currentGate: string;
  onUnreadChange?: (count: number) => void;
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function PilgrimChatDrawer({
  pilgrimId,
  pilgrimSecret,
  pilgrimName,
  open,
  onOpenChange,
  onAcquireLocation,
  currentFloor,
  currentBuilding,
  currentGate,
  onUnreadChange,
}: PilgrimChatDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [draft, setDraft] = useState<string>("");
  const [sending, setSending] = useState<boolean>(false);
  const [sendingLocation, setSendingLocation] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const initializedRef = useRef<boolean>(false);
  const lastNotifiedMuthawwifIdRef = useRef<string | null>(null);

  const updateUnread = useCallback(
    (count: number) => {
      setUnreadCount(count);
      onUnreadChange?.(count);
    },
    [onUnreadChange]
  );

  const markAsRead = useCallback(async () => {
    if (!pilgrimId || !pilgrimSecret) return;
    try {
      const res = await fetch("/api/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pilgrimId, pilgrimSecret }),
      });
      if (res.ok) {
        updateUnread(0);
      }
    } catch {
      // ignore
    }
  }, [pilgrimId, pilgrimSecret, updateUnread]);

  const fetchMessages = useCallback(async () => {
    if (!pilgrimId || !pilgrimSecret) return;
    try {
      const res = await fetch(
        `/api/chat?pilgrimId=${encodeURIComponent(pilgrimId)}`,
        {
          headers: { "x-pilgrim-secret": pilgrimSecret },
          cache: "no-store",
        }
      );
      if (!res.ok) return;
      const data = (await res.json()) as {
        messages?: ChatMessage[];
        summary?: ChatThreadSummary | null;
      };
      const nextMsgs = Array.isArray(data.messages) ? data.messages : [];
      setMessages(nextMsgs);

      const latestMuthawwif = [...nextMsgs]
        .reverse()
        .find((m) => m.senderRole === "muthawwif");

      if (!initializedRef.current) {
        initializedRef.current = true;
        lastNotifiedMuthawwifIdRef.current = latestMuthawwif?.id ?? null;
      } else if (
        latestMuthawwif &&
        latestMuthawwif.id !== lastNotifiedMuthawwifIdRef.current
      ) {
        lastNotifiedMuthawwifIdRef.current = latestMuthawwif.id;
        playChatNotificationChime("pilgrim");
        if (open) {
          void markAsRead();
        }
      }

      if (open && (data.summary?.unreadByPilgrim ?? 0) > 0) {
        void markAsRead();
      } else {
        updateUnread(data.summary?.unreadByPilgrim ?? 0);
      }
    } catch {
      // ignore polling error
    }
  }, [pilgrimId, pilgrimSecret, open, markAsRead, updateUnread]);

  // Visibility-aware polling (4s open, 12s closed, paused when tab hidden)
  useEffect(() => {
    if (!pilgrimId || !pilgrimSecret) return;

    const runPoll = () => {
      if (
        typeof document !== "undefined" &&
        document.visibilityState === "hidden"
      ) {
        return;
      }
      void fetchMessages();
    };

    runPoll();
    const intervalMs = open ? 4000 : 12000;
    const timer = setInterval(runPoll, intervalMs);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void fetchMessages();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pilgrimId, pilgrimSecret, open, fetchMessages]);

  useEffect(() => {
    if (open) {
      void markAsRead();
      setTimeout(() => {
        listEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 80);
    }
  }, [open, markAsRead]);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length, open]);

  const sendMessage = async (
    text: string,
    kind: ChatMessageKind = "text",
    location?: { lat: number; lng: number; label?: string }
  ) => {
    const trimmed = text.trim();
    if (!trimmed || !pilgrimId || !pilgrimSecret) return;
    setSending(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pilgrimId,
          pilgrimSecret,
          senderRole: "pilgrim",
          senderName: pilgrimName.trim() || "Jamaah",
          text: trimmed,
          kind,
          location,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal mengirim pesan.");
        return;
      }
      if (data.message) {
        setMessages((prev) =>
          prev.some((m) => m.id === data.message.id)
            ? prev
            : [...prev, data.message as ChatMessage]
        );
      }
      setDraft("");
    } catch {
      setErrorMsg("Koneksi terputus. Coba kirim ulang.");
    } finally {
      setSending(false);
    }
  };

  const handleSendCurrentLocation = async () => {
    setSendingLocation(true);
    setErrorMsg("");
    try {
      const reading = await onAcquireLocation();
      const labelParts = [currentGate, currentBuilding, currentFloor].filter(
        Boolean
      );
      const label = labelParts.join(" • ") || "Lokasi Saya";

      if (reading.lat !== null && reading.lng !== null) {
        await sendMessage(
          `Lokasi saya saat ini (${
            reading.source === "ip" ? "Perkiraan IP" : "GPS"
          }): ${label}`,
          "location",
          { lat: reading.lat, lng: reading.lng, label }
        );
      } else {
        setErrorMsg(
          "GPS nonaktif — info gedung & lantai dikirim tanpa titik koordinat."
        );
        await sendMessage(
          `GPS saya nonaktif. Posisi perkiraan: ${label}`,
          "text"
        );
      }
    } finally {
      setSendingLocation(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button (always easy to reach) */}
      {!open ? (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Buka Chat Muthawwif"
          className="fixed bottom-20 lg:bottom-6 right-4 z-40 inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-extrabold text-sm sm:text-base shadow-xl border-2 border-[#e5c774]/70 cursor-pointer min-h-[52px] transition-transform active:scale-95"
        >
          <MessageCircle className="w-5 h-5 shrink-0" />
          <span>Chat Muthawwif</span>
          {unreadCount > 0 ? (
            <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-full bg-red-600 text-white text-xs font-extrabold border-2 border-white">
              {unreadCount}
            </span>
          ) : null}
        </button>
      ) : null}

      {/* Drawer Panel */}
      {open ? (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex justify-end items-end sm:items-stretch"
          onClick={() => onOpenChange(false)}
        >
          <div
            className="w-full sm:max-w-md h-[90vh] sm:h-full bg-[#faf8f3] flex flex-col rounded-t-3xl sm:rounded-none shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-[#0b4f3a] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-[#e5c774] shrink-0" />
                  <span>Chat Muthawwif</span>
                </h2>
                <p className="text-xs text-emerald-100 truncate">
                  Balas cepat &amp; kirim lokasi langsung ke pembimbing
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Tutup chat"
                className="w-11 h-11 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="bg-white border border-[#e5e0d5] rounded-2xl p-5 text-center space-y-2 mt-4">
                  <p className="text-base font-bold text-[#17231e]">
                    Assalamu&apos;alaikum, ada yang bisa dibantu?
                  </p>
                  <p className="text-sm text-[#52635c]">
                    Ketuk salah satu tombol cepat di bawah atau kirim lokasi
                    Anda agar Muthawwif mudah menemukan Anda.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.senderRole === "pilgrim";
                  const mapsUrl = msg.location
                    ? `https://www.google.com/maps/dir/?api=1&destination=${msg.location.lat},${msg.location.lng}`
                    : null;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        isMine ? "items-end" : "items-start"
                      }`}
                    >
                      <span className="text-[11px] font-semibold text-[#52635c] mb-1 px-1">
                        {isMine ? "Anda" : msg.senderName || "Muthawwif"} •{" "}
                        {formatTime(msg.createdAt)}
                      </span>

                      {msg.kind === "meeting_point" && msg.location ? (
                        <div className="max-w-[90%] rounded-2xl bg-blue-50 border-2 border-blue-300 text-blue-950 p-4 space-y-2.5 shadow-xs">
                          <p className="text-xs font-extrabold uppercase text-blue-800 flex items-center gap-1.5">
                            <MapPin className="w-4 h-4" />
                            ★ Titik Kumpul Rombongan
                          </p>
                          <p className="text-base font-bold leading-snug">
                            {msg.text}
                          </p>
                          {mapsUrl ? (
                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold"
                            >
                              <ExternalLink className="w-4 h-4" />
                              Arahkan ke Titik Kumpul (Maps)
                            </a>
                          ) : null}
                        </div>
                      ) : msg.kind === "location" && msg.location ? (
                        <div
                          className={`max-w-[90%] rounded-2xl p-4 space-y-2.5 border ${
                            isMine
                              ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                              : "bg-white text-[#17231e] border-[#e5e0d5]"
                          }`}
                        >
                          <p className="text-base font-semibold leading-snug flex items-start gap-2">
                            <LocateFixed className="w-5 h-5 shrink-0 mt-0.5 text-[#e5c774]" />
                            <span>{msg.text}</span>
                          </p>
                          <p
                            className={`text-xs font-mono ${
                              isMine ? "text-emerald-100" : "text-[#52635c]"
                            }`}
                          >
                            {msg.location.lat.toFixed(5)},{" "}
                            {msg.location.lng.toFixed(5)}
                          </p>
                          {mapsUrl ? (
                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold ${
                                isMine
                                  ? "bg-[#e5c774] text-[#17231e]"
                                  : "bg-[#0b4f3a] text-white"
                              }`}
                            >
                              <ExternalLink className="w-4 h-4" />
                              Buka di Google Maps
                            </a>
                          ) : null}
                        </div>
                      ) : (
                        <div
                          className={`max-w-[88%] rounded-2xl px-4 py-3 text-base leading-relaxed shadow-xs ${
                            isMine
                              ? "bg-[#0b4f3a] text-white rounded-br-sm"
                              : "bg-white border border-[#e5e0d5] text-[#17231e] rounded-bl-sm"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">
                            {msg.text}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
              <div ref={listEndRef} />
            </div>

            {/* Footer Controls (Elderly-friendly large tap targets) */}
            <div className="bg-white border-t border-[#e5e0d5] p-3.5 space-y-2.5 shrink-0">
              {errorMsg ? (
                <p className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
                  {errorMsg}
                </p>
              ) : null}

              {/* Quick Reply 1-Tap */}
              <div className="flex flex-wrap gap-2">
                {PILGRIM_QUICK_REPLIES.map((reply) => (
                  <button
                    key={reply}
                    type="button"
                    disabled={sending}
                    onClick={() => {
                      if (reply.endsWith("...")) {
                        setDraft(reply.slice(0, -3) + " ");
                      } else {
                        void sendMessage(reply, "quick_reply");
                      }
                    }}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] hover:border-[#0b4f3a] text-sm font-bold text-[#17231e] cursor-pointer disabled:opacity-50"
                  >
                    {reply}
                  </button>
                ))}
              </div>

              {/* Send Current GPS Button */}
              <button
                type="button"
                disabled={sending || sendingLocation}
                onClick={() => void handleSendCurrentLocation()}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#f6ecd2] hover:bg-[#efe0b8] border border-[#c89b3c] text-[#6e5010] font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <LocateFixed className="w-5 h-5 shrink-0" />
                <span>
                  {sendingLocation
                    ? "Mengambil Lokasi GPS..."
                    : "Kirim Lokasi Sekarang"}
                </span>
              </button>

              {/* Message Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendMessage(draft, "text");
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  maxLength={500}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Tulis pesan untuk Muthawwif..."
                  className="flex-1 min-w-0 min-h-[48px] px-4 py-3 rounded-xl border-2 border-[#e5e0d5] bg-[#faf8f3] text-base focus:outline-none focus:border-[#0b4f3a]"
                />
                <button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  className="min-h-[48px] px-5 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-extrabold text-base inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <Send className="w-5 h-5" />
                  <span>Kirim</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
