"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Pin,
  Repeat,
  RotateCcw,
  RotateCw,
  Scale,
  Search,
  Square,
  Volume2,
} from "lucide-react";
import {
  DAM_FIDYAH_CASES,
  DOA_LIST,
  IHRAM_PROHIBITIONS,
  MANASIK_STEPS,
  MIQAT_LOCATIONS,
  TAWAF_ROUND_PROMPTS,
} from "@/data/manasik";
import { playSpeech, stopSpeech } from "@/lib/audio";
import HubSubNav from "@/components/HubSubNav";

function ManasikContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const [tab, setTab] = useState<"panduan" | "counter" | "doa" | "miqat">(
    initialTab === "counter"
      ? "counter"
      : initialTab === "doa"
        ? "doa"
        : initialTab === "miqat"
          ? "miqat"
          : "panduan"
  );
  const [ritualType, setRitualType] = useState<"umroh" | "haji">("umroh");
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  // Counter Tawaf & Sa'i state
  const [counterMode, setCounterMode] = useState<"tawaf" | "sai">("tawaf");
  const [count, setCount] = useState<number>(0);
  const lastTapRef = useRef<number>(0);

  // Doa & Audio Hafalan state
  const [doaSearch, setDoaSearch] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [audioRate, setAudioRate] = useState<1 | 0.75>(1);
  const [audioLoop, setAudioLoop] = useState<boolean>(false);
  const [playingText, setPlayingText] = useState<string>("");

  const speakArabic = (text: string) => {
    if (playingText === text) {
      stopSpeech();
      setPlayingText("");
      return;
    }
    setPlayingText(text);
    void playSpeech(text, "ar", {
      rate: audioRate,
      loop: audioLoop,
      onEnd: () => {
        setPlayingText((curr) => (curr === text ? "" : curr));
      },
    });
  };

  useEffect(() => {
    try {
      const savedSteps = localStorage.getItem("manasik_completed_steps");
      if (savedSteps) setCompletedSteps(JSON.parse(savedSteps));
      const savedFavs = localStorage.getItem("manasik_fav_doa");
      if (savedFavs) setFavorites(JSON.parse(savedFavs));
      const savedCount = localStorage.getItem("manasik_counter_state");
      if (savedCount) {
        const parsed = JSON.parse(savedCount);
        if (parsed.mode === "tawaf" || parsed.mode === "sai")
          setCounterMode(parsed.mode);
        if (typeof parsed.count === "number") setCount(parsed.count);
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleStep = (id: string) => {
    setCompletedSteps((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem("manasik_completed_steps", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const incrementCounter = () => {
    // Anti accidental double tap (600ms guard)
    const now = Date.now();
    if (now - lastTapRef.current < 600) return;
    lastTapRef.current = now;

    setCount((prev) => {
      const next = prev >= 7 ? 7 : prev + 1;
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(next === 7 ? [120, 80, 120] : 50);
      }
      try {
        localStorage.setItem(
          "manasik_counter_state",
          JSON.stringify({ mode: counterMode, count: next })
        );
      } catch {
        // ignore
      }
      return next;
    });
  };

  const resetCounter = (mode = counterMode) => {
    setCounterMode(mode);
    setCount(0);
    try {
      localStorage.setItem(
        "manasik_counter_state",
        JSON.stringify({ mode, count: 0 })
      );
    } catch {
      // ignore
    }
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem("manasik_fav_doa", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const filteredSteps = MANASIK_STEPS.filter((s) => s.type === ritualType);
  const doneInRitual = filteredSteps.filter((s) =>
    completedSteps.includes(s.id)
  ).length;

  const currentRoundPrompt =
    TAWAF_ROUND_PROMPTS[Math.min(Math.max(count, 1), 7) - 1];

  const filteredDoa = DOA_LIST.filter((d) => {
    const q = doaSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      d.title.toLowerCase().includes(q) ||
      d.occasion.toLowerCase().includes(q) ||
      d.translation.toLowerCase().includes(q)
    );
  }).sort((a, b) => {
    const af = favorites.includes(a.id) ? 1 : 0;
    const bf = favorites.includes(b.id) ? 1 : 0;
    return bf - af;
  });

  return (
    <div className="space-y-5">
      <HubSubNav group="ibadah" />
      <div>
        <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-[#0b4f3a]" />
          Panduan Manasik, Counter &amp; Doa
        </h1>
        <p className="text-sm text-[#52635c]">
          Tuntunan praktis Umroh &amp; Haji, penghitung putaran Tawaf/Sa&apos;i, dan
          kumpulan doa lengkap dengan audio.
        </p>
      </div>

      {/* Main Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-1.5 rounded-2xl border border-[#e5e0d5]">
        {[
          { id: "panduan", label: "Panduan Manasik" },
          { id: "counter", label: "Counter Tawaf & Sa'i" },
          { id: "doa", label: "Doa & Dzikir" },
          { id: "miqat", label: "Miqat & Dam/Fidyah" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              setTab(item.id as "panduan" | "counter" | "doa" | "miqat")
            }
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              tab === item.id
                ? "bg-[#0b4f3a] text-white shadow-xs"
                : "text-[#52635c] hover:bg-[#faf8f3]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PANDUAN MANASIK */}
      {tab === "panduan" ? (
        <div className="space-y-5">
          {/* PERINGATAN DITARUH DI AWAL AGAR DIBACA SEBELUM MULAI */}
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-base text-amber-950 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-700 shrink-0" />
                ⚠️ BACA DULU: Larangan Selama Dalam Keadaan Ihram
              </h3>
              <a
                href="/panduan?tab=aturan"
                className="text-xs font-bold px-3 py-1 rounded-full bg-white border border-amber-300 text-amber-900 hover:bg-amber-100"
              >
                Cek Sabun/Parfum Aman →
              </a>
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-amber-950">
              {IHRAM_PROHIBITIONS.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-white border border-[#e5e0d5] p-1">
              <button
                type="button"
                onClick={() => setRitualType("umroh")}
                className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                  ritualType === "umroh"
                    ? "bg-[#0b4f3a] text-white"
                    : "text-[#52635c]"
                }`}
              >
                Alur Umroh (4 Tahap)
              </button>
              <button
                type="button"
                onClick={() => setRitualType("haji")}
                className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                  ritualType === "haji"
                    ? "bg-[#0b4f3a] text-white"
                    : "text-[#52635c]"
                }`}
              >
                Alur Haji Tamattu&apos; (6 Tahap)
              </button>
            </div>

            <div className="text-sm font-semibold text-[#0b4f3a]">
              Progres: {doneInRitual} / {filteredSteps.length} selesai
            </div>
          </div>

          <div className="space-y-4">
            {filteredSteps.map((step) => {
              const done = completedSteps.includes(step.id);
              return (
                <div
                  key={step.id}
                  className={`rounded-2xl border p-5 transition-all ${
                    done
                      ? "bg-emerald-50/70 border-emerald-300"
                      : "bg-white border-[#e5e0d5]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="w-7 h-7 rounded-full bg-[#0b4f3a] text-white text-xs font-bold flex items-center justify-center">
                          {step.order}
                        </span>
                        <h2 className="font-bold text-base sm:text-lg text-[#17231e]">
                          {step.title}
                        </h2>
                        <span className="font-arabic text-base text-[#0b4f3a]">
                          {step.arabicTitle}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#8a6518]">
                        Lokasi: {step.location}
                      </p>
                      <p className="text-sm text-[#52635c] pt-1">
                        {step.summary}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleStep(step.id)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        done
                          ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                          : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5]"
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{done ? "Selesai" : "Tandai"}</span>
                    </button>
                  </div>

                  {step.niatArabic ? (
                    <div className="mt-4 bg-[#faf8f3] border border-[#e5e0d5] rounded-xl p-4 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-[#8a6518]">
                          Bacaan Niat
                        </span>
                        <button
                          type="button"
                          onClick={() => speakArabic(step.niatArabic!)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b4f3a] hover:underline cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          Dengar
                        </button>
                      </div>
                      <p className="font-arabic text-2xl text-right text-[#17231e]">
                        {step.niatArabic}
                      </p>
                      <p className="text-xs italic text-[#0b4f3a] font-medium">
                        {step.niatLatin}
                      </p>
                      <p className="text-xs text-[#52635c]">
                        &ldquo;{step.niatMeaning}&rdquo;
                      </p>
                    </div>
                  ) : null}

                  <ul className="mt-3 space-y-1.5 text-sm text-[#17231e] list-disc pl-5">
                    {step.details.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* TAB 2: COUNTER TAWAF & SA'I */}
      {tab === "counter" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#e5e0d5] p-6 sm:p-8 flex flex-col items-center text-center space-y-5">
            <div className="inline-flex rounded-xl bg-[#faf8f3] border border-[#e5e0d5] p-1">
              <button
                type="button"
                onClick={() => resetCounter("tawaf")}
                className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                  counterMode === "tawaf"
                    ? "bg-[#0b4f3a] text-white"
                    : "text-[#52635c]"
                }`}
              >
                Tawaf (7 Putaran)
              </button>
              <button
                type="button"
                onClick={() => resetCounter("sai")}
                className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                  counterMode === "sai"
                    ? "bg-[#0b4f3a] text-white"
                    : "text-[#52635c]"
                }`}
              >
                Sa&apos;i (Shafa ↔ Marwah)
              </button>
            </div>

            {counterMode === "sai" ? (
              <div className="px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-bold text-[#0b4f3a]">
                {count === 0
                  ? "Mulai dari Bukit Shafa → menuju Marwah"
                  : count >= 7
                    ? "Selesai 7 Lintasan di Bukit Marwah — Lanjut Tahallul!"
                    : count % 2 === 1
                      ? `Lintasan ${count + 1}: Marwah → Shafa`
                      : `Lintasan ${count + 1}: Shafa → Marwah`}
              </div>
            ) : (
              <div className="px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-bold text-[#0b4f3a]">
                {count === 0
                  ? "Mulai sejajar Hajar Aswad (Ka'bah di sebelah kiri)"
                  : count >= 7
                    ? "Alhamdulillah, 7 Putaran Tawaf Selesai!"
                    : `Sedang di Putaran ke-${count} dari 7`}
              </div>
            )}

            {/* Big Anti-Mistap Counter Button */}
            <button
              type="button"
              onClick={incrementCounter}
              disabled={count >= 7}
              className={`w-56 h-56 rounded-full flex flex-col items-center justify-center shadow-lg border-8 transition-transform active:scale-95 cursor-pointer ${
                count >= 7
                  ? "bg-emerald-600 border-emerald-200 text-white"
                  : "haramain-pattern border-[#e5c774]/70 text-white"
              }`}
            >
              <span className="text-6xl font-extrabold font-mono leading-none">
                {count}
              </span>
              <span className="text-sm text-[#e5c774] font-semibold mt-2">
                dari 7 {counterMode === "tawaf" ? "Putaran" : "Lintasan"}
              </span>
              <span className="text-xs text-emerald-100 mt-1 flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5" />
                {count >= 7 ? "Selesai!" : "Ketuk Saat Sampai Batas"}
              </span>
            </button>

            {/* 7 Dots Progress */}
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <div
                  key={n}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border ${
                    n <= count
                      ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                      : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5]"
                  }`}
                >
                  {n}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setCount((c) => Math.max(0, c - 1))}
                className="px-4 py-2 rounded-xl border border-[#e5e0d5] text-sm font-semibold hover:bg-[#faf8f3] cursor-pointer"
              >
                -1 Koreksi
              </button>
              <button
                type="button"
                onClick={() => resetCounter(counterMode)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            </div>
          </div>

          {/* Recommended Dhikr for Current Round */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8a6518]">
                Anjuran Dzikir Putaran {Math.max(1, count)}
              </span>
              <button
                type="button"
                onClick={() => speakArabic(currentRoundPrompt.arabic)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-[#0b4f3a] text-xs font-bold cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Audio Arab
              </button>
            </div>
            <h3 className="font-bold text-base text-[#17231e]">
              {currentRoundPrompt.focus}
            </h3>
            <div className="bg-[#faf8f3] rounded-2xl p-4 border border-[#e5e0d5] space-y-2">
              <p className="font-arabic text-2xl text-right text-[#17231e]">
                {currentRoundPrompt.arabic}
              </p>
              <p className="text-sm italic text-[#0b4f3a] font-medium">
                {currentRoundPrompt.latin}
              </p>
              <p className="text-xs sm:text-sm text-[#52635c]">
                &ldquo;{currentRoundPrompt.meaning}&rdquo;
              </p>
            </div>
            <p className="text-xs text-[#52635c]">
              Catatan: Tidak ada doa wajib khusus yang membatasi setiap putaran
              Tawaf; jamaah bebas berdoa sesuai hajat, dan disunnahkan membaca
              doa Sapu Jagat antara Rukun Yamani dan Hajar Aswad.
            </p>
          </div>
        </div>
      ) : null}

      {/* TAB 3: DOA & DZIKIR */}
      {tab === "doa" ? (
        <div className="space-y-4">
          {/* Audio Hafalan Controls */}
          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-3.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#52635c]">
                Mode Hafalan Audio:
              </span>
              <div className="inline-flex rounded-xl bg-[#faf8f3] border border-[#e5e0d5] p-0.5">
                <button
                  type="button"
                  onClick={() => setAudioRate(1)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    audioRate === 1
                      ? "bg-[#0b4f3a] text-white"
                      : "text-[#52635c]"
                  }`}
                >
                  Normal 1x
                </button>
                <button
                  type="button"
                  onClick={() => setAudioRate(0.75)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    audioRate === 0.75
                      ? "bg-[#0b4f3a] text-white"
                      : "text-[#52635c]"
                  }`}
                >
                  Pelan 0.75x
                </button>
              </div>
              <button
                type="button"
                onClick={() => setAudioLoop((v) => !v)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  audioLoop
                    ? "bg-[#f6ecd2] text-[#7a5811] border-[#c89b3c]"
                    : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5]"
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                {audioLoop ? "Ulangi Aktif" : "Ulangi (Loop)"}
              </button>
            </div>
            {playingText ? (
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setPlayingText("");
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Stop Audio
              </button>
            ) : null}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#52635c] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={doaSearch}
              onChange={(e) => setDoaSearch(e.target.value)}
              placeholder="Cari doa (mis. Talbiyah, Zamzam, Ka'bah, Arafah)..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#e5e0d5] text-sm focus:outline-none focus:border-[#0b4f3a]"
            />
          </div>

          <div className="space-y-4">
            {filteredDoa.map((doa) => {
              const isFav = favorites.includes(doa.id);
              const isPlaying = playingText === doa.arabic;
              return (
                <div
                  key={doa.id}
                  className={`rounded-2xl border p-5 space-y-3 ${
                    isFav
                      ? "bg-[#faf8f3] border-[#c89b3c]"
                      : "bg-white border-[#e5e0d5]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-base text-[#17231e]">
                          {doa.title}
                        </h3>
                        {isFav ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#f6ecd2] text-[#7a5811]">
                            📌 Di-Pin
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-[#8a6518] font-medium">
                        {doa.occasion}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakArabic(doa.arabic)}
                        aria-label={`Putar audio ${doa.title}`}
                        className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                          isPlaying
                            ? "bg-red-600 text-white"
                            : "bg-emerald-50 text-[#0b4f3a] hover:bg-emerald-100"
                        }`}
                      >
                        {isPlaying ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                        <span className="hidden sm:inline">
                          {isPlaying ? "Stop" : "Dengar"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(doa.id)}
                        aria-label={`Sematkan doa ${doa.title}`}
                        title={isFav ? "Lepas Pin" : "Pin ke Atas"}
                        className={`p-2 rounded-xl border cursor-pointer ${
                          isFav
                            ? "bg-[#f6ecd2] text-[#8a6518] border-[#c89b3c]"
                            : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5]"
                        }`}
                      >
                        <Pin className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="font-arabic text-2xl sm:text-3xl text-right text-[#17231e] bg-[#faf8f3] p-4 rounded-xl border border-[#f0ece3]">
                    {doa.arabic}
                  </p>
                  <p className="text-sm italic text-[#0b4f3a] font-medium">
                    {doa.latin}
                  </p>
                  <p className="text-sm text-[#52635c] leading-relaxed">
                    Artinya: &ldquo;{doa.translation}&rdquo;
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* TAB 4: MIQAT & DAM / FIDYAH */}
      {tab === "miqat" ? (
        <div className="space-y-6">
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 text-xs sm:text-sm text-red-950 flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <strong>⚠️ PERINGATAN PENTING SEBELUM TERBANG / NAIK BUS:</strong>{" "}
              Jangan melewati garis batas <strong>Miqat</strong> tanpa berniat
              Ihram jika memang berniat Umroh/Haji — melewati Miqat tanpa niat
              mewajibkan <strong>Dam (1 ekor kambing)</strong>. Dengarkan
              pengumuman pilot (±30 menit sebelum Yalamlam/Qarnul Manazil) atau
              siapkan kain ihram sebelum ke Bir Ali.
            </div>
          </div>

          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-bold text-[#17231e] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#0b4f3a]" />
                Panduan 5 Titik Miqat Makani &amp; Tan&apos;im
              </h2>
              <p className="text-xs sm:text-sm text-[#52635c]">
                Batas tempat wajib mulai berniat Ihram Haji/Umroh sebelum masuk
                Tanah Haram Makkah.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MIQAT_LOCATIONS.map((m) => (
                <div
                  key={m.id}
                  className="bg-white rounded-2xl border border-[#e5e0d5] p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-base text-[#17231e]">
                        {m.name}
                      </h3>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0b4f3a] border border-emerald-200 shrink-0">
                        {m.distanceToMakkahKm} km
                      </span>
                    </div>
                    <p className="font-arabic text-lg text-right text-[#0b4f3a]">
                      {m.arabicName}
                    </p>
                    <p className="text-xs font-bold text-[#8a6518]">
                      Untuk: {m.usedBy}
                    </p>
                    <p className="text-xs sm:text-sm text-[#52635c] leading-relaxed">
                      {m.note}
                    </p>
                  </div>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${m.lat},${m.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] hover:border-[#0b4f3a] text-xs font-bold text-[#0b4f3a]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Lihat Lokasi di Google Maps
                  </a>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-bold text-[#17231e] flex items-center gap-2">
                <Scale className="w-5 h-5 text-[#c89b3c]" />
                Panduan &amp; Kalkulator Dam / Fidyah
              </h2>
              <p className="text-xs sm:text-sm text-[#52635c]">
                Ringkasan ketentuan Dam &amp; Fidyah agar jamaah tenang dan
                tahu langkah penyempurnaan ibadah bila terjadi pelanggaran ihram.
              </p>
            </div>
            <div className="space-y-4">
              {DAM_FIDYAH_CASES.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-2.5"
                >
                  <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#f6ecd2] text-[#7a5811]">
                    {item.category}
                  </span>
                  <h3 className="font-bold text-base text-[#17231e]">
                    {item.title}
                  </h3>
                  <p className="text-sm font-bold text-[#0b4f3a]">
                    Ketentuan: {item.penaltySummary}
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-[#17231e]">
                    {item.options.map((opt, idx) => (
                      <li key={idx}>{opt}</li>
                    ))}
                  </ul>
                  <p className="text-xs text-[#52635c] bg-[#faf8f3] border border-[#f0ece3] p-3 rounded-xl">
                    <strong>Catatan:</strong> {item.note}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

export default function ManasikPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-[#52635c]">
          Memuat panduan manasik...
        </div>
      }
    >
      <ManasikContent />
    </Suspense>
  );
}
