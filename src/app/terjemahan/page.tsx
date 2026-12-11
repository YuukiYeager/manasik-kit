"use client";

import React, { useRef, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Copy,
  Languages,
  Maximize2,
  Mic,
  MicOff,
  Search,
  Volume2,
  X,
} from "lucide-react";
import { PHRASEBOOK, type PhraseCategory } from "@/data/phrases";

const PHRASE_CATEGORIES: ("Semua" | PhraseCategory)[] = [
  "Semua",
  "Darurat & Tersesat",
  "Masjid & Ibadah",
  "Hotel & Transportasi",
  "Belanja & Makan",
  "Kesehatan & Apotek",
];

function speakText(text: string, lang: "ar-SA" | "id-ID") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  utter.rate = lang === "ar-SA" ? 0.85 : 0.95;
  window.speechSynthesis.speak(utter);
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export default function TerjemahanPage() {
  const [direction, setDirection] = useState<"id-ar" | "ar-id">("id-ar");
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<{
    translatedText: string;
    transliteration: string | null;
    provider: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Voice-to-Arabic state
  const [listening, setListening] = useState(false);
  const [voiceHint, setVoiceHint] = useState("");
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const [category, setCategory] = useState<"Semua" | PhraseCategory>("Semua");
  const [phraseSearch, setPhraseSearch] = useState("");
  const [fullscreenCard, setFullscreenCard] = useState<{
    arabic: string;
    indonesian: string;
    transliteration?: string | null;
  } | null>(null);

  const translateNow = async (
    textToTranslate: string,
    dir: "id-ar" | "ar-id",
    autoSpeak = false
  ) => {
    if (!textToTranslate.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToTranslate, direction: dir }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menerjemahkan teks.");
        return;
      }
      setResult({
        translatedText: data.translatedText,
        transliteration: data.transliteration,
        provider: data.provider,
      });
      if (autoSpeak && data.translatedText) {
        speakText(data.translatedText, dir === "id-ar" ? "ar-SA" : "id-ID");
      }
    } catch {
      setError(
        "Koneksi internet bermasalah. Anda tetap bisa memakai Buku Frasa Cepat offline di bawah."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTranslate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    await translateNow(inputText, direction, false);
  };

  const toggleVoiceInput = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceHint(
        "Browser ini belum mendukung perekam suara (Speech Recognition). Gunakan Chrome di Android/Desktop atau Safari terbaru."
      );
      return;
    }

    setVoiceHint("");
    setError("");
    const rec = new SpeechRec();
    rec.lang = direction === "id-ar" ? "id-ID" : "ar-SA";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript?.trim() || "";
      if (transcript) {
        setInputText(transcript);
        setVoiceHint(`Terdengar: "${transcript}" — menerjemahkan & membacakan...`);
        void translateNow(transcript, direction, true);
      }
    };

    rec.onerror = (ev) => {
      setListening(false);
      setVoiceHint(
        ev.error === "not-allowed"
          ? "Izin mikrofon ditolak. Aktifkan izin mikrofon browser Anda."
          : "Suara tidak terdengar jelas. Silakan coba ketuk mikrofon lagi."
      );
    };

    rec.onend = () => {
      setListening(false);
    };

    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const swapDirection = () => {
    setDirection((prev) => (prev === "id-ar" ? "ar-id" : "id-ar"));
    if (result?.translatedText) {
      setInputText(result.translatedText);
      setResult(null);
    }
  };

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const filteredPhrases = PHRASEBOOK.filter((item) => {
    if (category !== "Semua" && item.category !== category) return false;
    const q = phraseSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      item.indonesian.toLowerCase().includes(q) ||
      item.transliteration.toLowerCase().includes(q) ||
      item.arabic.includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
          <Languages className="w-6 h-6 text-[#0b4f3a]" />
          Penerjemah Suara &amp; Teks Indonesia ↔ Arab
        </h1>
        <p className="text-sm text-[#52635c]">
          Cukup tekan <strong>Mikrofon</strong> dan berbicara Bahasa Indonesia —
          otomatis diterjemahkan &amp; dibacakan dalam Bahasa Arab, atau gunakan
          Buku Frasa Cepat offline.
        </p>
      </div>

      {/* Live Translator + Voice Card */}
      <form
        onSubmit={handleTranslate}
        className="bg-white rounded-3xl border border-[#e5e0d5] p-5 sm:p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#0b4f3a]">
            {direction === "id-ar" ? "Indonesia" : "Arab (العربية)"}
          </span>

          <button
            type="button"
            onClick={swapDirection}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#faf8f3] border border-[#e5e0d5] text-xs font-bold text-[#17231e] hover:border-[#0b4f3a] cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Tukar Bahasa</span>
          </button>

          <span className="text-sm font-bold text-[#8a6518]">
            {direction === "id-ar" ? "Arab (العربية)" : "Indonesia"}
          </span>
        </div>

        {/* Big Elderly-Friendly Voice Button */}
        <button
          type="button"
          onClick={toggleVoiceInput}
          className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
            listening
              ? "bg-red-600 text-white sos-pulse"
              : "bg-emerald-50 hover:bg-emerald-100 text-[#0b4f3a] border-2 border-[#0b4f3a]/30"
          }`}
        >
          {listening ? (
            <>
              <MicOff className="w-5 h-5" />
              <span>Mendengarkan... Ketuk untuk Selesai</span>
            </>
          ) : (
            <>
              <Mic className="w-5 h-5" />
              <span>
                Bicara Langsung ({direction === "id-ar" ? "Indonesia → Suara Arab" : "Arab → Indonesia"})
              </span>
            </>
          )}
        </button>

        {voiceHint ? (
          <p className="text-xs font-semibold text-[#0b4f3a] bg-[#faf8f3] border border-[#e5e0d5] px-3.5 py-2 rounded-xl">
            {voiceHint}
          </p>
        ) : null}

        <textarea
          rows={3}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={
            direction === "id-ar"
              ? "Atau ketik kalimat Indonesia... contoh: Tolong antar saya ke Masjidil Haram pintu 79"
              : "اكتب النص العربي هنا..."
          }
          className={`w-full p-4 rounded-2xl border border-[#e5e0d5] bg-[#faf8f3] text-base focus:outline-none focus:border-[#0b4f3a] ${
            direction === "ar-id" ? "font-arabic text-right text-xl" : ""
          }`}
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              "Saya tersesat, saya jamaah dari Indonesia.",
              "Di mana tempat wudhu dan toilet?",
              "Berapa harga ini?",
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setDirection("id-ar");
                  setInputText(sample);
                  void translateNow(sample, "id-ar", false);
                }}
                className="text-xs px-2.5 py-1 rounded-lg bg-[#faf8f3] border border-[#e5e0d5] text-[#52635c] hover:text-[#0b4f3a] hover:border-[#0b4f3a] cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading || !inputText.trim()}
            className="px-6 py-2.5 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-bold text-sm cursor-pointer disabled:opacity-50"
          >
            {loading ? "Menerjemahkan..." : "Terjemahkan"}
          </button>
        </div>

        {error ? (
          <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
            {error}
          </p>
        ) : null}

        {result ? (
          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase text-[#0b4f3a]">
                Hasil Terjemahan ({result.provider})
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      result.translatedText,
                      direction === "id-ar" ? "ar-SA" : "id-ID"
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0b4f3a] text-white text-xs font-bold cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Suara
                </button>
                <button
                  type="button"
                  onClick={() => copyText("result", result.translatedText)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-xs font-bold text-[#0b4f3a] cursor-pointer"
                >
                  {copiedId === "result" ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  Salin
                </button>
                {direction === "id-ar" ? (
                  <button
                    type="button"
                    onClick={() =>
                      setFullscreenCard({
                        arabic: result.translatedText,
                        indonesian: inputText,
                        transliteration: result.transliteration,
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#c89b3c] text-white text-xs font-bold cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Layar Penuh
                  </button>
                ) : null}
              </div>
            </div>

            <p
              className={
                direction === "id-ar"
                  ? "font-arabic text-3xl text-right text-[#17231e]"
                  : "text-lg font-bold text-[#17231e]"
              }
            >
              {result.translatedText}
            </p>

            {result.transliteration ? (
              <p className="text-sm italic text-[#0b4f3a] font-medium">
                Cara baca: {result.transliteration}
              </p>
            ) : null}
          </div>
        ) : null}
      </form>

      {/* Curated Offline Phrasebook */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#17231e]">
            Buku Frasa Cepat Siap Pakai (Tersedia Offline)
          </h2>
          <p className="text-xs sm:text-sm text-[#52635c]">
            Ketuk tombol <strong>Suara</strong> untuk memutar pelafalan Arab
            atau <strong>Tunjukkan</strong> agar tulisan tampil besar di layar
            HP.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#52635c] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={phraseSearch}
              onChange={(e) => setPhraseSearch(e.target.value)}
              placeholder="Cari frasa (mis. tersesat, pintu, taksi, obat, kurma, tawar)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-sm focus:outline-none focus:border-[#0b4f3a]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PHRASE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  category === cat
                    ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                    : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredPhrases.map((phrase) => (
            <div
              key={phrase.id}
              className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#faf8f3] text-[#8a6518] border border-[#e5e0d5]">
                  {phrase.category}
                </span>
                <p className="font-bold text-sm sm:text-base text-[#17231e]">
                  {phrase.indonesian}
                </p>
                <p className="font-arabic text-2xl text-right text-[#0b4f3a] bg-[#faf8f3] px-3 py-2 rounded-xl">
                  {phrase.arabic}
                </p>
                <p className="text-xs italic text-[#52635c]">
                  {phrase.transliteration}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => speakText(phrase.arabic, "ar-SA")}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold hover:bg-[#0f6b4e] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Putar Suara
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFullscreenCard({
                      arabic: phrase.arabic,
                      indonesian: phrase.indonesian,
                      transliteration: phrase.transliteration,
                    })
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#f6ecd2] text-[#7a5811] text-xs font-bold hover:bg-[#efe0b8] cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Tunjukkan Layar
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Full-screen Show-to-Local Modal */}
      {fullscreenCard ? (
        <div
          className="fixed inset-0 z-50 bg-[#0b4f3a] text-white p-6 flex flex-col items-center justify-center text-center"
          onClick={() => setFullscreenCard(null)}
        >
          <button
            type="button"
            onClick={() => setFullscreenCard(null)}
            className="absolute top-5 right-5 p-3 rounded-full bg-white/15 text-white cursor-pointer"
            aria-label="Tutup layar penuh"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="max-w-2xl space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs uppercase tracking-widest text-[#e5c774] font-bold">
              Tunjukkan Layar Ini ke Petugas / Warga Lokal
            </p>
            <p className="font-arabic text-4xl sm:text-6xl leading-loose">
              {fullscreenCard.arabic}
            </p>
            {fullscreenCard.transliteration ? (
              <p className="text-lg text-[#e5c774] italic">
                {fullscreenCard.transliteration}
              </p>
            ) : null}
            <p className="text-base sm:text-lg text-emerald-100">
              ({fullscreenCard.indonesian})
            </p>
            <button
              type="button"
              onClick={() => speakText(fullscreenCard.arabic, "ar-SA")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-[#0b4f3a] font-bold text-base cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
              Putar Suara Arab
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
