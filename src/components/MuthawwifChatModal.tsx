"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Battery,
  BatteryLow,
  Clock,
  ExternalLink,
  LocateFixed,
  MapPin,
  MessageCircle,
  Send,
  X,
} from "lucide-react";
import type { ChatMessage, ChatMessageKind } from "@/types/chat";
import type { MeetingPoint, PilgrimLocation } from "@/types/tracking";

const MUTHAWWIF_QUICK_REPLIES = [
  "Tetap di tempat, saya menuju lokasi Anda",
  "Foto nomor pintu terdekat lalu kirim info ya",
  "Bergerak perlahan ke Titik Kumpul",
];

interface MuthawwifChatModalProps {
  pilgrim: PilgrimLocation;
  meetingPoint: MeetingPoint | null;
  onClose: () => void;
  onActivity?: () => void;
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

function getMinutesSince(iso: string): number {
  return Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  );
}

export default function MuthawwifChatModal({
  pilgrim,
  meetingPoint,
  onClose,
  onActivity,
}: MuthawwifChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState<string>("");
  const [sending, setSending] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [sosMinutes, setSosMinutes] = useState<number>(() =>
    pilgrim.sosTriggeredAt ? getMinutesSince(pilgrim.sosTriggeredAt) : 0
  );

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const onActivityRef = useRef(onActivity);

  useEffect(() => {
    onActivityRef.current = onActivity;
  }, [onActivity]);

  useEffect(() => {
    if (pilgrim.status !== "sos" || !pilgrim.sosTriggeredAt) return;
    setSosMinutes(getMinutesSince(pilgrim.sosTriggeredAt));
    const t = setInterval(() => {
      if (pilgrim.sosTriggeredAt) {
        setSosMinutes(getMinutesSince(pilgrim.sosTriggeredAt));
      }
    }, 30000);
    return () => clearInterval(t);
  }, [pilgrim.status, pilgrim.sosTriggeredAt]);

  const markRead = useCallback(async () => {
    try {
      await fetch("/api/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pilgrimId: pilgrim.id }),
      });
      onActivityRef.current?.();
    } catch {
      // ignore
    }
  }, [pilgrim.id]);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/chat?pilgrimId=${encodeURIComponent(pilgrim.id)}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = await res.json();
      setMessages(Array.isArray(data.messages) ? data.messages : []);
      if ((data.summary?.unreadByMuthawwif ?? 0) > 0) {
        void markRead();
      }
    } catch {
      // ignore
    }
  }, [pilgrim.id, markRead]);

  useEffect(() => {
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
    void markRead();
    const timer = setInterval(runPoll, 4000);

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
  }, [fetchMessages, markRead]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const sendMessage = async (
    text: string,
    kind: ChatMessageKind = "text",
    location?: { lat: number; lng: number; label?: string }
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setSending(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pilgrimId: pilgrim.id,
          senderRole: "muthawwif",
          senderName: "Muthawwif",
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
      onActivityRef.current?.();
    } catch {
      setErrorMsg("Koneksi gagal. Coba kirim ulang.");
    } finally {
      setSending(false);
    }
  };

  const handleSendMeetingPoint = async () => {
    if (!meetingPoint) return;
    const text = `Silakan menuju Titik Kumpul: ${meetingPoint.title} — ${meetingPoint.gateOrLandmark} (${meetingPoint.building}, ${meetingPoint.floor}).`;
    await sendMessage(text.slice(0, 500), "meeting_point", {
      lat: meetingPoint.lat,
      lng: meetingPoint.lng,
      label: `${meetingPoint.title} • ${meetingPoint.gateOrLandmark}`,
    });
  };

  const lowBat =
    typeof pilgrim.batteryLevel === "number" && pilgrim.batteryLevel < 20;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl h-[90vh] sm:h-[82vh] bg-[#faf8f3] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#e5e0d5] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Pilgrim Context */}
        <div className="bg-[#0b4f3a] text-white px-5 py-4 space-y-2 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <MessageCircle className="w-4 h-4 text-[#e5c774] shrink-0" />
                <h2 className="font-extrabold text-base sm:text-lg truncate">
                  {pilgrim.name}
                </h2>
                <span
                  className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                    pilgrim.status === "sos"
                      ? "bg-red-600 text-white"
                      : pilgrim.status === "assistance"
                        ? "bg-orange-500 text-white"
                        : pilgrim.status === "found"
                          ? "bg-amber-400 text-[#17231e]"
                          : "bg-emerald-300/25 text-emerald-100"
                  }`}
                >
                  {pilgrim.status === "sos"
                    ? "SOS"
                    : pilgrim.status === "assistance"
                      ? "KURSI RODA"
                      : pilgrim.status === "found"
                        ? "DITEMUKAN"
                        : "AMAN"}
                </span>
              </div>
              <p className="text-xs text-emerald-100 mt-0.5">
                {pilgrim.building} • {pilgrim.floor}
                {pilgrim.gateOrLandmark ? ` • ${pilgrim.gateOrLandmark}` : ""}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup chat"
              className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-emerald-100/95">
            <span className="font-mono bg-white/10 px-2 py-0.5 rounded">
              {pilgrim.groupCode}
            </span>
            {pilgrim.batteryLevel !== null && pilgrim.batteryLevel !== undefined ? (
              <span
                className={`inline-flex items-center gap-1 ${
                  lowBat ? "text-amber-300 font-bold" : ""
                }`}
              >
                {lowBat ? (
                  <BatteryLow className="w-3.5 h-3.5" />
                ) : (
                  <Battery className="w-3.5 h-3.5" />
                )}
                Baterai {pilgrim.batteryLevel}%
              </span>
            ) : null}
            {pilgrim.status === "sos" && pilgrim.sosTriggeredAt ? (
              <span className="inline-flex items-center gap-1 text-red-200 font-bold">
                <Clock className="w-3.5 h-3.5" />
                Durasi SOS: {sosMinutes} mnt
              </span>
            ) : null}
          </div>
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="bg-white border border-[#e5e0d5] rounded-2xl p-5 text-center space-y-1.5 mt-4">
              <p className="font-bold text-sm text-[#17231e]">
                Belum ada percakapan dengan {pilgrim.name}.
              </p>
              <p className="text-xs text-[#52635c]">
                Anda dapat memulai chat duluan untuk mengecek kondisi atau
                mengirim titik kumpul rombongan.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.senderRole === "muthawwif";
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
                    {isMine ? "Anda (Muthawwif)" : msg.senderName || pilgrim.name}{" "}
                    • {formatTime(msg.createdAt)}
                  </span>

                  {msg.kind === "meeting_point" && msg.location ? (
                    <div className="max-w-[88%] rounded-2xl bg-blue-50 border border-blue-300 text-blue-950 p-3.5 space-y-2">
                      <p className="text-[11px] font-extrabold uppercase text-blue-800 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />★ Titik Kumpul Aktif
                      </p>
                      <p className="text-sm font-semibold">{msg.text}</p>
                      {mapsUrl ? (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-bold"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Buka Maps
                        </a>
                      ) : null}
                    </div>
                  ) : msg.kind === "location" && msg.location ? (
                    <div
                      className={`max-w-[88%] rounded-2xl p-3.5 space-y-2 border ${
                        isMine
                          ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                          : "bg-white text-[#17231e] border-[#e5e0d5]"
                      }`}
                    >
                      <p className="text-sm font-semibold flex items-start gap-1.5">
                        <LocateFixed className="w-4 h-4 shrink-0 mt-0.5 text-[#c89b3c]" />
                        <span>{msg.text}</span>
                      </p>
                      <p
                        className={`text-[11px] font-mono ${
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
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0b4f3a] text-white text-xs font-bold"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Rute Google Maps
                        </a>
                      ) : null}
                    </div>
                  ) : (
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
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

        {/* Footer */}
        <div className="bg-white border-t border-[#e5e0d5] p-3.5 space-y-2.5 shrink-0">
          {errorMsg ? (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-xl">
              {errorMsg}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-1.5">
            {MUTHAWWIF_QUICK_REPLIES.map((reply) => (
              <button
                key={reply}
                type="button"
                disabled={sending}
                onClick={() => void sendMessage(reply, "quick_reply")}
                className="px-3 py-1.5 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] hover:border-[#0b4f3a] text-xs font-bold text-[#17231e] cursor-pointer disabled:opacity-50"
              >
                {reply}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={sending || !meetingPoint}
            onClick={() => void handleSendMeetingPoint()}
            className="w-full py-2.5 px-4 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-300 text-blue-900 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <MapPin className="w-4 h-4 shrink-0" />
            <span>
              {meetingPoint
                ? `Kirim Titik Kumpul Aktif (${meetingPoint.gateOrLandmark})`
                : "Titik Kumpul Belum Diatur"}
            </span>
          </button>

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
              placeholder={`Tulis pesan ke ${pilgrim.name}...`}
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm focus:outline-none focus:border-[#0b4f3a]"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              className="px-4 py-2.5 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>Kirim</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
