"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Headphones,
  Layers,
  List,
  Pause,
  Play,
  Repeat,
  Search,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import {
  QURAN_JUZ_STARTS,
  QURAN_SURAHS,
  type QuranSurahMeta,
} from "@/data/quran-meta";
import type { QuranAyahPayload } from "@/app/api/quran/route";
import { stopSpeech } from "@/lib/audio";
import HubSubNav from "@/components/HubSubNav";

type QariId =
  | "Alafasy_128kbps"
  | "Abdurrahmaan_As-Sudais_192kbps"
  | "Husary_128kbps";

const QARI_OPTIONS: { id: QariId; label: string; note: string }[] = [
  {
    id: "Alafasy_128kbps",
    label: "Syekh Mishary Alafasy",
    note: "Merdu & Populer",
  },
  {
    id: "Abdurrahmaan_As-Sudais_192kbps",
    label: "Syekh As-Sudais",
    note: "Imam Masjidil Haram",
  },
  {
    id: "Husary_128kbps",
    label: "Syekh Al-Husary",
    note: "Tartil & Tajwid Jelas",
  },
];

const FEATURED_SURAHS = [
  { surah: 1, ayah: 1, label: "Al-Fatihah" },
  { surah: 2, ayah: 255, label: "Ayat Kursi" },
  { surah: 18, ayah: 1, label: "Al-Kahfi (Jumat)" },
  { surah: 36, ayah: 1, label: "Yasin" },
  { surah: 55, ayah: 1, label: "Ar-Rahman" },
  { surah: 56, ayah: 1, label: "Al-Waqiah" },
  { surah: 67, ayah: 1, label: "Al-Mulk (Malam)" },
  { surah: 112, ayah: 1, label: "3 Qul (Al-Ikhlas)" },
];

const EASTERN_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

function toArabicDigits(num: number): string {
  return String(num).replace(/[0-9]/g, (d) => EASTERN_DIGITS[Number(d)]);
}

function getEveryAyahUrl(qari: QariId, surah: number, ayah: number): string {
  const s = String(surah).padStart(3, "0");
  const a = String(ayah).padStart(3, "0");
  return `https://everyayah.com/data/${qari}/${s}${a}.mp3`;
}

interface QuranBookmark {
  surah: number;
  ayah: number;
  surahName: string;
  arabicPreview: string;
  savedAt: string;
}

interface LastReadState {
  surah: number;
  ayah: number;
  surahName: string;
  updatedAt: string;
}

interface SurahCacheData {
  surah: number;
  ayahs: QuranAyahPayload[];
}

function QuranContent() {
  const searchParams = useSearchParams();
  const initialSurahParam = Number(searchParams.get("surah") || "0");
  const initialAyahParam = Number(searchParams.get("ayah") || "0");

  const [viewMode, setViewMode] = useState<"reader" | "directory">(
    initialSurahParam >= 1 && initialSurahParam <= 114 ? "reader" : "directory"
  );
  const [activeSurahNum, setActiveSurahNum] = useState<number>(
    initialSurahParam >= 1 && initialSurahParam <= 114 ? initialSurahParam : 1
  );
  const [targetAyahScroll, setTargetAyahScroll] = useState<number | null>(
    initialAyahParam >= 1 ? initialAyahParam : null
  );

  // Directory filters
  const [dirSearch, setDirSearch] = useState("");
  const [dirFilter, setDirFilter] = useState<
    "all" | "pilihan" | "makkiyah" | "madaniyah" | "juz" | "bookmarks"
  >("all");

  // Reader data & loading
  const [ayahs, setAyahs] = useState<QuranAyahPayload[]>([]);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [loadError, setLoadError] = useState("");

  // Reader settings
  const [qari, setQari] = useState<QariId>("Alafasy_128kbps");
  const [fontScale, setFontScale] = useState<"md" | "lg" | "xl">("lg");
  const [showTranslation, setShowTranslation] = useState(true);
  const [showLatin, setShowLatin] = useState(false);
  const [mushafFocus, setMushafFocus] = useState(false);
  const [jumpAyahInput, setJumpAyahInput] = useState("");

  // Audio playback
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [autoPlayNext, setAutoPlayNext] = useState(true);
  const [repeatSingleAyah, setRepeatSingleAyah] = useState(false);
  const [audioRate, setAudioRate] = useState<1 | 0.75>(1);
  const [audioError, setAudioError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ayahRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Persistence: Last read, Bookmarks, Khatam Juz sync
  const [lastRead, setLastRead] = useState<LastReadState | null>(null);
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>([]);
  const [completedJuz, setCompletedJuz] = useState<number[]>([]);
  const [copiedKey, setCopiedKey] = useState<string>("");

  const activeMeta: QuranSurahMeta = useMemo(
    () =>
      QURAN_SURAHS.find((s) => s.number === activeSurahNum) || QURAN_SURAHS[0],
    [activeSurahNum]
  );

  useEffect(() => {
    try {
      const lr = localStorage.getItem("manasik_quran_last_read_v1");
      if (lr) setLastRead(JSON.parse(lr));
      const bm = localStorage.getItem("manasik_quran_bookmarks_v1");
      if (bm) setBookmarks(JSON.parse(bm));
      const kj = localStorage.getItem("manasik_khatam_juz");
      if (kj) setCompletedJuz(JSON.parse(kj));
      const prefs = localStorage.getItem("manasik_quran_prefs_v1");
      if (prefs) {
        const p = JSON.parse(prefs);
        if (p.qari) setQari(p.qari);
        if (p.fontScale) setFontScale(p.fontScale);
        if (typeof p.showTranslation === "boolean")
          setShowTranslation(p.showTranslation);
        if (typeof p.showLatin === "boolean") setShowLatin(p.showLatin);
      }
    } catch {}

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const savePrefs = useCallback(
    (patch: {
      qari?: QariId;
      fontScale?: "md" | "lg" | "xl";
      showTranslation?: boolean;
      showLatin?: boolean;
    }) => {
      try {
        const next = {
          qari: patch.qari ?? qari,
          fontScale: patch.fontScale ?? fontScale,
          showTranslation: patch.showTranslation ?? showTranslation,
          showLatin: patch.showLatin ?? showLatin,
        };
        localStorage.setItem("manasik_quran_prefs_v1", JSON.stringify(next));
      } catch {}
    },
    [qari, fontScale, showTranslation, showLatin]
  );

  const stopAudio = useCallback(() => {
    stopSpeech();
    if (audioRef.current) {
      try {
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {}
      audioRef.current = null;
    }
    setPlayingAyah(null);
  }, []);

  const loadSurah = useCallback(async (surahNumber: number) => {
    setLoadingSurah(true);
    setLoadError("");
    setAudioError("");

    // Try local offline cache first for instant rendering
    try {
      const rawCache = localStorage.getItem("manasik_quran_cache_v1");
      if (rawCache) {
        const cacheList: SurahCacheData[] = JSON.parse(rawCache);
        const hit = cacheList.find((c) => c.surah === surahNumber);
        if (hit && hit.ayahs.length > 0) {
          setAyahs(hit.ayahs);
          setLoadingSurah(false);
          return;
        }
      }
    } catch {}

    try {
      const res = await fetch(`/api/quran?surah=${surahNumber}`);
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.ayahs)) {
        throw new Error(data.error || "Gagal memuat surah.");
      }
      setAyahs(data.ayahs);
      try {
        const rawCache = localStorage.getItem("manasik_quran_cache_v1");
        const prevList: SurahCacheData[] = rawCache ? JSON.parse(rawCache) : [];
        const updated = [
          { surah: surahNumber, ayahs: data.ayahs },
          ...prevList.filter((c) => c.surah !== surahNumber),
        ].slice(0, 12);
        localStorage.setItem(
          "manasik_quran_cache_v1",
          JSON.stringify(updated)
        );
      } catch {}
    } catch (e) {
      setLoadError(
        e instanceof Error
          ? e.message
          : "Gagal memuat Al-Qur'an. Periksa koneksi internet Anda."
      );
      setAyahs([]);
    } finally {
      setLoadingSurah(false);
    }
  }, []);

  useEffect(() => {
    if (viewMode === "reader") {
      stopAudio();
      void loadSurah(activeSurahNum);
    }
  }, [activeSurahNum, viewMode, loadSurah, stopAudio]);

  // Scroll to target ayah when loaded
  useEffect(() => {
    if (!targetAyahScroll || ayahs.length === 0) return;
    const el = ayahRefs.current[targetAyahScroll];
    if (el) {
      setTimeout(() => {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 120);
      setTargetAyahScroll(null);
    }
  }, [ayahs, targetAyahScroll]);

  const openSurah = (surahNum: number, ayahNum = 1) => {
    stopAudio();
    setActiveSurahNum(surahNum);
    setTargetAyahScroll(ayahNum > 1 ? ayahNum : null);
    setViewMode("reader");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const playAyahNumber = useCallback(
    (ayahNum: number) => {
      setAudioError("");
      if (playingAyah === ayahNum && audioRef.current) {
        stopAudio();
        return;
      }

      stopSpeech();
      if (audioRef.current) {
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current.pause();
      }

      const url = getEveryAyahUrl(qari, activeSurahNum, ayahNum);
      const audio = new Audio(url);
      audio.playbackRate = audioRate;
      audioRef.current = audio;
      setPlayingAyah(ayahNum);

      const el = ayahRefs.current[ayahNum];
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      audio.onended = () => {
        if (repeatSingleAyah) {
          playAyahNumber(ayahNum);
          return;
        }
        if (autoPlayNext && ayahNum < activeMeta.ayahs) {
          playAyahNumber(ayahNum + 1);
          return;
        }
        setPlayingAyah(null);
      };

      audio.onerror = () => {
        setPlayingAyah(null);
        setAudioError(
          "Audio ayat gagal diputar (periksa koneksi atau coba ganti Qari)."
        );
      };

      audio.play().catch(() => {
        setPlayingAyah(null);
        setAudioError(
          "Browser memblokir putar otomatis; ketuk tombol Putar sekali lagi."
        );
      });
    },
    [
      playingAyah,
      qari,
      activeSurahNum,
      audioRate,
      repeatSingleAyah,
      autoPlayNext,
      activeMeta.ayahs,
      stopAudio,
    ]
  );

  // Sync live playbackRate changes when rate button is toggled during playback
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = audioRate;
    }
  }, [audioRate]);

  const markLastRead = (ayahNum: number) => {
    const next: LastReadState = {
      surah: activeSurahNum,
      ayah: ayahNum,
      surahName: activeMeta.nameId,
      updatedAt: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setLastRead(next);
    try {
      localStorage.setItem("manasik_quran_last_read_v1", JSON.stringify(next));
    } catch {}
  };

  const toggleBookmark = (ayahObj: QuranAyahPayload) => {
    setBookmarks((prev) => {
      const exists = prev.some(
        (b) => b.surah === activeSurahNum && b.ayah === ayahObj.numberInSurah
      );
      const next = exists
        ? prev.filter(
            (b) =>
              !(b.surah === activeSurahNum && b.ayah === ayahObj.numberInSurah)
          )
        : [
            {
              surah: activeSurahNum,
              ayah: ayahObj.numberInSurah,
              surahName: activeMeta.nameId,
              arabicPreview: ayahObj.arabicUthmani.slice(0, 75),
              savedAt: new Date().toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
              }),
            },
            ...prev,
          ].slice(0, 50);
      try {
        localStorage.setItem(
          "manasik_quran_bookmarks_v1",
          JSON.stringify(next)
        );
      } catch {}
      return next;
    });
  };

  const toggleJuzComplete = (juzNum: number) => {
    setCompletedJuz((prev) => {
      const next = prev.includes(juzNum)
        ? prev.filter((x) => x !== juzNum)
        : [...prev, juzNum].sort((a, b) => a - b);
      try {
        localStorage.setItem("manasik_khatam_juz", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const copyAyahText = (ayahObj: QuranAyahPayload) => {
    const text = `${ayahObj.arabicUthmani}\n\n"${ayahObj.translationId}"\n(QS. ${activeMeta.nameId} [${activeSurahNum}]: ${ayahObj.numberInSurah})`;
    navigator.clipboard?.writeText(text).catch(() => {});
    const key = `${activeSurahNum}:${ayahObj.numberInSurah}`;
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1800);
  };

  const handleJumpAyah = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(jumpAyahInput);
    if (!Number.isInteger(num) || num < 1 || num > activeMeta.ayahs) return;
    const el = ayahRefs.current[num];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    setJumpAyahInput("");
  };

  const filteredSurahs = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    return QURAN_SURAHS.filter((s) => {
      if (dirFilter === "makkiyah" && s.type !== "Makkiyah") return false;
      if (dirFilter === "madaniyah" && s.type !== "Madaniyah") return false;
      if (
        dirFilter === "pilihan" &&
        !FEATURED_SURAHS.some((f) => f.surah === s.number)
      )
        return false;
      if (!q) return true;
      return (
        s.nameId.toLowerCase().includes(q) ||
        s.meaningId.toLowerCase().includes(q) ||
        String(s.number) === q
      );
    });
  }, [dirSearch, dirFilter]);

  const activeJuzList = useMemo(() => {
    const set = new Set<number>();
    for (const a of ayahs) set.add(a.juz);
    return Array.from(set);
  }, [ayahs]);

  const uthmaniSizeClass =
    fontScale === "xl"
      ? "text-3xl sm:text-4xl"
      : fontScale === "lg"
        ? "text-2xl sm:text-3xl"
        : "text-xl sm:text-2xl";

  return (
    <div className="space-y-5">
      <HubSubNav group="ibadah" />

      {/* Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#0b4f3a]" />
            Al-Qur&apos;an Digital (Rasm Utsmani)
          </h1>
          <p className="text-sm text-[#52635c]">
            Mushaf Madinah <strong>Rasm Utsmani</strong> lengkap 30 Juz (114
            Surat), terjemah Indonesia, latin, murottal 3 Qari, penanda bacaan
            &amp; sinkron target khatam.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setViewMode(viewMode === "directory" ? "reader" : "directory");
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#e5e0d5] hover:border-[#0b4f3a] text-xs font-bold text-[#0b4f3a] cursor-pointer"
          >
            <List className="w-4 h-4" />
            <span>
              {viewMode === "directory" ? "Buka Mushaf" : "Daftar 114 Surat"}
            </span>
          </button>

          <Link
            href="/ibadah?tab=khatam"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#f6ecd2] border border-[#e5c774] text-xs font-bold text-[#7a5811]"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Khatam: {completedJuz.length}/30 Juz</span>
          </Link>
        </div>
      </div>

      {/* Last Read & Quick Access Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {lastRead ? (
          <button
            type="button"
            onClick={() => openSurah(lastRead.surah, lastRead.ayah)}
            className="lg:col-span-5 text-left rounded-2xl bg-[#0b4f3a] text-white p-4 flex items-center justify-between gap-3 shadow-sm hover:bg-[#0f6b4e] transition-colors cursor-pointer"
          >
            <div className="space-y-0.5 min-w-0">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#e5c774] uppercase">
                <BookMarked className="w-3.5 h-3.5" />
                Lanjutkan Terakhir Baca
              </span>
              <p className="font-bold text-base truncate">
                QS. {lastRead.surahName} — Ayat {lastRead.ayah}
              </p>
              <p className="text-[11px] text-emerald-100/80">
                Disimpan {lastRead.updatedAt}
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-[#e5c774] shrink-0" />
          </button>
        ) : (
          <div className="lg:col-span-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase text-[#0b4f3a]">
                Tilawah di Tanah Suci
              </p>
              <p className="text-xs sm:text-sm text-[#17231e] mt-0.5">
                Ketuk ikon <strong>Terakhir Baca</strong> pada ayat manapun
                untuk melanjutkan nanti.
              </p>
            </div>
          </div>
        )}

        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e5e0d5] p-3.5 space-y-2">
          <p className="text-[11px] font-bold uppercase text-[#8a6518] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            Pintasan Surat &amp; Ayat Pilihan Haji/Umroh:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {FEATURED_SURAHS.map((item) => (
              <button
                key={`${item.surah}-${item.ayah}`}
                type="button"
                onClick={() => openSurah(item.surah, item.ayah)}
                className="px-3 py-1.5 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] hover:border-[#0b4f3a] text-xs font-bold text-[#17231e] cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* DIRECTORY VIEW */}
      {viewMode === "directory" ? (
        <section className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#52635c] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={dirSearch}
                onChange={(e) => setDirSearch(e.target.value)}
                placeholder="Cari surat atau nomor (mis. Al-Kahf, Yasin, Ar-Rahman, 67)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-sm focus:outline-none focus:border-[#0b4f3a]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "all", label: "Semua (114 Surat)" },
                { id: "pilihan", label: "Pilihan Harian" },
                { id: "juz", label: "Daftar Juz (1–30)" },
                { id: "makkiyah", label: "Makkiyah" },
                { id: "madaniyah", label: "Madaniyah" },
                { id: "bookmarks", label: `Bookmark (${bookmarks.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    setDirFilter(
                      t.id as
                        | "all"
                        | "pilihan"
                        | "makkiyah"
                        | "madaniyah"
                        | "juz"
                        | "bookmarks"
                    )
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    dirFilter === t.id
                      ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                      : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {dirFilter === "juz" ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {QURAN_JUZ_STARTS.map((j) => {
                const startMeta = QURAN_SURAHS.find(
                  (s) => s.number === j.surah
                );
                const done = completedJuz.includes(j.juz);
                return (
                  <button
                    key={j.juz}
                    type="button"
                    onClick={() => openSurah(j.surah, j.ayah)}
                    className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                      done
                        ? "bg-emerald-50/70 border-emerald-300"
                        : "bg-white border-[#e5e0d5] hover:border-[#0b4f3a]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#0b4f3a]">
                        Juz {j.juz}
                      </span>
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      ) : null}
                    </div>
                    <p className="text-xs font-bold text-[#17231e] mt-1 truncate">
                      {startMeta?.nameId || `Surah ${j.surah}`}
                    </p>
                    <p className="text-[11px] text-[#52635c]">
                      Mulai Ayat {j.ayah}
                    </p>
                  </button>
                );
              })}
            </div>
          ) : dirFilter === "bookmarks" ? (
            bookmarks.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#e5e0d5] p-6 text-center text-sm text-[#52635c]">
                Belum ada ayat yang di-bookmark. Buka surat lalu tekan ikon
                Bookmark pada ayat pilihan Anda.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {bookmarks.map((bm) => (
                  <div
                    key={`${bm.surah}-${bm.ayah}`}
                    className="bg-white rounded-2xl border border-[#e5e0d5] p-4 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => openSurah(bm.surah, bm.ayah)}
                      className="text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <p className="text-xs font-bold text-[#0b4f3a]">
                        QS. {bm.surahName} • Ayat {bm.ayah} ({bm.savedAt})
                      </p>
                      <p className="font-uthmani text-lg text-[#17231e] truncate mt-1">
                        {bm.arabicPreview}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => openSurah(bm.surah, bm.ayah)}
                      className="px-3 py-1.5 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold shrink-0 cursor-pointer"
                    >
                      Buka
                    </button>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredSurahs.map((s) => (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => openSurah(s.number, 1)}
                  className="bg-white rounded-2xl border border-[#e5e0d5] hover:border-[#0b4f3a] p-4 flex items-center justify-between gap-3 text-left transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-[#0b4f3a] font-extrabold text-sm flex items-center justify-center shrink-0">
                      {s.number}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-sm sm:text-base text-[#17231e] truncate">
                        {s.nameId}
                      </p>
                      <p className="text-xs text-[#52635c] truncate">
                        {s.meaningId} • {s.ayahs} Ayat • {s.type}
                      </p>
                    </div>
                  </div>
                  <span className="font-uthmani text-xl text-[#0b4f3a] shrink-0">
                    {s.arabic.replace("سُورَةُ ", "")}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      ) : (
        /* READER VIEW */
        <section className="space-y-4">
          {/* Surah Banner & Prev/Next */}
          <div className="haramain-pattern rounded-3xl p-5 sm:p-6 text-white shadow-md border border-[#d4af57]/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    stopAudio();
                    setViewMode("directory");
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  114 Surat
                </button>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/15 text-[#f6ecd2]">
                  Surat ke-{activeMeta.number} • {activeMeta.type} •{" "}
                  {activeMeta.ayahs} Ayat
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {activeSurahNum > 1 ? (
                  <button
                    type="button"
                    onClick={() => openSurah(activeSurahNum - 1, 1)}
                    className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                  >
                    ← Sebelumnya
                  </button>
                ) : null}
                {activeSurahNum < 114 ? (
                  <button
                    type="button"
                    onClick={() => openSurah(activeSurahNum + 1, 1)}
                    className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                  >
                    Berikutnya →
                  </button>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold">
                  QS. {activeMeta.nameId}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100/90">
                  Arti: {activeMeta.meaningId}
                  {activeJuzList.length > 0
                    ? ` • Juz ${activeJuzList.join(", ")}`
                    : ""}
                </p>
              </div>
              <p className="font-uthmani text-3xl sm:text-4xl text-[#e5c774]">
                {activeMeta.arabic}
              </p>
            </div>

            {/* Khatam Juz Sync Strip */}
            {activeJuzList.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {activeJuzList.map((j) => {
                  const done = completedJuz.includes(j);
                  return (
                    <button
                      key={j}
                      type="button"
                      onClick={() => toggleJuzComplete(j)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        done
                          ? "bg-[#e5c774] text-[#17231e]"
                          : "bg-white/15 text-white hover:bg-white/25"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {done
                          ? `Juz ${j} Selesai ✓`
                          : `Tandai Juz ${j} Selesai`}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Reader Supporting Toolbar */}
          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Qari & Surah Audio Playback */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (playingAyah !== null) {
                      stopAudio();
                    } else {
                      playAyahNumber(1);
                    }
                  }}
                  disabled={ayahs.length === 0}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50 ${
                    playingAyah !== null
                      ? "bg-red-600 text-white"
                      : "bg-[#0b4f3a] text-white hover:bg-[#0f6b4e]"
                  }`}
                >
                  {playingAyah !== null ? (
                    <>
                      <Square className="w-3.5 h-3.5" />
                      <span>Hentikan (Ayat {playingAyah})</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Putar Surah</span>
                    </>
                  )}
                </button>

                <div className="inline-flex items-center gap-1.5 bg-[#faf8f3] border border-[#e5e0d5] rounded-xl px-2.5 py-1.5">
                  <Headphones className="w-3.5 h-3.5 text-[#0b4f3a]" />
                  <select
                    value={qari}
                    onChange={(e) => {
                      const nextQ = e.target.value as QariId;
                      setQari(nextQ);
                      savePrefs({ qari: nextQ });
                      if (playingAyah !== null) stopAudio();
                    }}
                    className="bg-transparent text-xs font-bold text-[#17231e] focus:outline-none"
                  >
                    {QARI_OPTIONS.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.label} ({q.note})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setAutoPlayNext((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    autoPlayNext
                      ? "bg-emerald-50 border-emerald-300 text-[#0b4f3a]"
                      : "bg-white border-[#e5e0d5] text-[#52635c]"
                  }`}
                >
                  Lanjut Otomatis
                </button>

                <button
                  type="button"
                  onClick={() => setRepeatSingleAyah((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    repeatSingleAyah
                      ? "bg-[#f6ecd2] border-[#c89b3c] text-[#7a5811]"
                      : "bg-white border-[#e5e0d5] text-[#52635c]"
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                  Ulang Ayat
                </button>

                <button
                  type="button"
                  onClick={() => setAudioRate((r) => (r === 1 ? 0.75 : 1))}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    audioRate === 0.75
                      ? "bg-[#f6ecd2] border-[#c89b3c] text-[#7a5811]"
                      : "bg-white border-[#e5e0d5] text-[#52635c]"
                  }`}
                >
                  {audioRate === 0.75 ? "0.75x Pelan" : "1x Normal"}
                </button>
              </div>

              {/* Jump to Ayah */}
              <form
                onSubmit={handleJumpAyah}
                className="flex items-center gap-1.5"
              >
                <input
                  type="number"
                  min={1}
                  max={activeMeta.ayahs}
                  value={jumpAyahInput}
                  onChange={(e) => setJumpAyahInput(e.target.value)}
                  placeholder={`Ayat 1–${activeMeta.ayahs}`}
                  className="w-28 px-2.5 py-1.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs font-semibold"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] hover:border-[#0b4f3a] text-xs font-bold text-[#17231e] cursor-pointer"
                >
                  Loncat
                </button>
              </form>
            </div>

            {/* Display Controls: Font size, Translation, Latin, Focus Mushaf */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#f0ece3]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-[#52635c] mr-1">
                  Huruf Utsmani:
                </span>
                {(
                  [
                    { id: "md", label: "Sedang" },
                    { id: "lg", label: "Besar" },
                    { id: "xl", label: "Lansia XL" },
                  ] as const
                ).map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => {
                      setFontScale(sz.id);
                      savePrefs({ fontScale: sz.id });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                      fontScale === sz.id
                        ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                        : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5]"
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMushafFocus(false);
                    const next = !showTranslation;
                    setShowTranslation(next);
                    savePrefs({ showTranslation: next });
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                    !mushafFocus && showTranslation
                      ? "bg-emerald-50 border-emerald-300 text-[#0b4f3a]"
                      : "bg-white border-[#e5e0d5] text-[#52635c]"
                  }`}
                >
                  Terjemah ID
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMushafFocus(false);
                    const next = !showLatin;
                    setShowLatin(next);
                    savePrefs({ showLatin: next });
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                    !mushafFocus && showLatin
                      ? "bg-emerald-50 border-emerald-300 text-[#0b4f3a]"
                      : "bg-white border-[#e5e0d5] text-[#52635c]"
                  }`}
                >
                  Latin
                </button>
                <button
                  type="button"
                  onClick={() => setMushafFocus((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                    mushafFocus
                      ? "bg-[#c89b3c] border-[#c89b3c] text-white"
                      : "bg-white border-[#e5e0d5] text-[#52635c]"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  Mode Fokus Mushaf
                </button>
              </div>
            </div>

            {audioError ? (
              <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {audioError}
              </p>
            ) : null}
          </div>

          {/* Bismillah Header (Surahs 2..114 except 9) */}
          {activeSurahNum !== 1 && activeSurahNum !== 9 ? (
            <div className="bg-white rounded-2xl border border-[#e5e0d5] py-4 px-6 text-center">
              <p className="font-uthmani text-2xl sm:text-3xl text-[#0b4f3a]">
                بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
              </p>
            </div>
          ) : null}

          {/* Ayah List / Mushaf Focus View */}
          {loadingSurah ? (
            <div className="bg-white rounded-3xl border border-[#e5e0d5] p-8 text-center text-sm text-[#52635c]">
              Memuat teks Rasm Utsmani &amp; terjemahan...
            </div>
          ) : loadError ? (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-red-800">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadSurah(activeSurahNum)}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
              >
                Coba Muat Ulang
              </button>
            </div>
          ) : mushafFocus ? (
            <div className="bg-white rounded-3xl border-2 border-[#e5e0d5] p-5 sm:p-8 shadow-sm">
              <div className={`font-uthmani ${uthmaniSizeClass} text-[#17231e] text-right leading-[2.45]`}>
                {ayahs.map((a) => {
                  const isPlaying = playingAyah === a.numberInSurah;
                  return (
                    <span
                      key={a.numberInSurah}
                      ref={(el) => {
                        ayahRefs.current[a.numberInSurah] = el as HTMLDivElement | null;
                      }}
                      onClick={() => playAyahNumber(a.numberInSurah)}
                      title={`Ketuk untuk memutar Ayat ${a.numberInSurah}`}
                      className={`cursor-pointer rounded-lg px-1 transition-colors ${
                        isPlaying
                          ? "bg-emerald-50/90 text-[#0b4f3a]"
                          : "hover:bg-[#faf8f3]"
                      }`}
                    >
                      {a.arabicUthmani}{" "}
                      <span className="inline-block text-[#8a6518] font-bold mx-1">
                        ﴿{toArabicDigits(a.numberInSurah)}﴾
                      </span>{" "}
                    </span>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#52635c] text-center mt-5 pt-3 border-t border-[#f0ece3]">
                Ketuk langsung pada ayat mana saja untuk memutar / menghentikan
                audio Qari.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {ayahs.map((a) => {
                const isPlaying = playingAyah === a.numberInSurah;
                const isBookmarked = bookmarks.some(
                  (b) =>
                    b.surah === activeSurahNum && b.ayah === a.numberInSurah
                );
                const isLastReadHere =
                  lastRead?.surah === activeSurahNum &&
                  lastRead?.ayah === a.numberInSurah;
                const copyKey = `${activeSurahNum}:${a.numberInSurah}`;

                return (
                  <div
                    key={a.numberInSurah}
                    ref={(el) => {
                      ayahRefs.current[a.numberInSurah] = el;
                    }}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-3 transition-colors ${
                      isPlaying
                        ? "bg-emerald-50/60 border-[#0b4f3a] shadow-sm"
                        : isLastReadHere
                          ? "bg-amber-50/40 border-[#c89b3c]"
                          : "bg-white border-[#e5e0d5]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-[#0b4f3a]">
                          {activeSurahNum}:{a.numberInSurah}
                        </span>
                        <span className="text-[11px] font-semibold text-[#52635c]">
                          Juz {a.juz} • Hal {a.page}
                        </span>
                        {a.sajda ? (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#f6ecd2] text-[#7a5811]">
                            ۩ Ayat Sajdah
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => playAyahNumber(a.numberInSurah)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                            isPlaying
                              ? "bg-red-600 text-white border-red-600"
                              : "bg-[#faf8f3] text-[#0b4f3a] border-[#e5e0d5] hover:border-[#0b4f3a]"
                          }`}
                        >
                          {isPlaying ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              <span>Jeda</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Putar</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => markLastRead(a.numberInSurah)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                            isLastReadHere
                              ? "bg-[#c89b3c] text-white border-[#c89b3c]"
                              : "bg-white text-[#52635c] border-[#e5e0d5] hover:border-[#0b4f3a]"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {isLastReadHere ? "Terakhir Baca" : "Tandai Baca"}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleBookmark(a)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                            isBookmarked
                              ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                              : "bg-white text-[#52635c] border-[#e5e0d5]"
                          }`}
                        >
                          <BookMarked className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => copyAyahText(a)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border bg-white text-[#52635c] border-[#e5e0d5] cursor-pointer"
                          title="Salin Ayat"
                        >
                          {copiedKey === copyKey ? (
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Rasm Utsmani Script */}
                    <p
                      className={`font-uthmani ${uthmaniSizeClass} text-[#17231e] pt-1`}
                    >
                      {a.arabicUthmani}{" "}
                      <span className="text-[#8a6518] font-bold mx-1">
                        ﴿{toArabicDigits(a.numberInSurah)}﴾
                      </span>
                    </p>

                    {showLatin && a.transliteration ? (
                      <p className="text-xs sm:text-sm italic text-[#8a6518] font-medium">
                        {a.transliteration}
                      </p>
                    ) : null}

                    {showTranslation ? (
                      <p className="text-xs sm:text-sm text-[#52635c] leading-relaxed">
                        {a.translationId}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom Next/Prev Surah Navigation */}
          <div className="flex items-center justify-between gap-3 pt-2">
            {activeSurahNum > 1 ? (
              <button
                type="button"
                onClick={() => openSurah(activeSurahNum - 1, 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#e5e0d5] hover:border-[#0b4f3a] text-xs font-bold text-[#17231e] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>
                  QS. {QURAN_SURAHS[activeSurahNum - 2]?.nameId || "Sebelumnya"}
                </span>
              </button>
            ) : (
              <div />
            )}

            {activeSurahNum < 114 ? (
              <button
                type="button"
                onClick={() => openSurah(activeSurahNum + 1, 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white text-xs font-bold cursor-pointer"
              >
                <span>
                  QS. {QURAN_SURAHS[activeSurahNum]?.nameId || "Berikutnya"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : null}
          </div>
        </section>
      )}
    </div>
  );
}

export default function QuranPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-[#52635c]">
          Memuat Al-Qur&apos;an Digital Rasm Utsmani...
        </div>
      }
    >
      <QuranContent />
    </Suspense>
  );
}
