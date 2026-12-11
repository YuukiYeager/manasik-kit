"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Clock,
  Globe2,
  Languages,
  LocateFixed,
  MapPin,
  Megaphone,
  Pin,
  Search,
  ShieldAlert,
  Sparkles,
  ThermometerSun,
  Volume2,
  Wrench,
  X,
} from "lucide-react";
import {
  computePrayerSchedule,
  formatCountdown,
  formatHijriDate,
} from "@/lib/prayer";
import { useAutoLocation } from "@/lib/useAutoLocation";
import type { GroupAnnouncement } from "@/lib/announcements-store";
import { DESTINATIONS } from "@/data/destinations";
import { DOA_LIST } from "@/data/manasik";
import { FIQIH_FAQ } from "@/data/fiqih";
import { PHRASEBOOK } from "@/data/phrases";
import { playSpeech } from "@/lib/audio";

interface QuickToolItem {
  id: string;
  href: string;
  label: string;
  keywords: string;
}

const PINNABLE_TOOLS: QuickToolItem[] = [
  { id: "tawaf", href: "/manasik?tab=counter", label: "Counter Tawaf & Sa'i", keywords: "tawaf sai putaran counter" },
  { id: "kiblat", href: "/kiblat", label: "Kompas Kiblat", keywords: "kiblat kompas kabah arah" },
  { id: "ikon-arab", href: "/terjemahan", label: "Terjemahan & Ikon Arab", keywords: "arab terjemahan suara ikon angka rambu" },
  { id: "pintu", href: "/tools?tab=pintu", label: "Ingat Pintu, Bus & Koper", keywords: "pintu sandal bus koper parkir" },
  { id: "idcard", href: "/tools?tab=idcard", label: "Kartu ID QR & Kontak", keywords: "kartu id qr darurat kontak muthawwif" },
  { id: "titipan", href: "/ibadah?tab=titipan", label: "Buku Titipan Doa", keywords: "titipan doa keluarga" },
  { id: "jenazah", href: "/ibadah?tab=jenazah", label: "Sholat Jenazah & Pesawat", keywords: "jenazah pesawat tayamum jamak qashar" },
  { id: "denah", href: "/panduan?tab=denah", label: "Denah SVG & Fiqih Haid", keywords: "denah haramain nabawi haid muslimah fiqih jumrah askar jumat" },
  { id: "suar", href: "/tools?tab=suar", label: "Suar Malam & Silent Masjid", keywords: "suar lightstick malam silent masjid" },
  { id: "budget", href: "/perjalanan?tab=budget", label: "Budget, Tawar & Bagasi", keywords: "budget belanja tawar koper bagasi oleh-oleh" },
  { id: "obat", href: "/perjalanan?tab=kesehatan", label: "Obat Lansia & P3K Arab", keywords: "obat lansia p3k sakit dokter apotek" },
  { id: "brankas", href: "/persiapan?tab=brankas", label: "Brankas Dokumen & SIM", keywords: "paspor visa nusuk sim esim countdown tabungan backup" },
  { id: "tahlil", href: "/ziarah?tab=tahlil", label: "Ziarah, Tahlil & Surah", keywords: "ziarah kubur tahlil surah kahfi mulk wali songo" },
  { id: "kurs", href: "/tools?tab=kurs", label: "Konverter Riyal (SAR)", keywords: "kurs riyal rupiah sar idr" },
];

const DEFAULT_PINNED_TOOL_IDS = ["tawaf", "kiblat", "ikon-arab", "pintu"];

const MAIN_HUBS = [
  {
    href: "/sholat",
    title: "Sholat & Kiblat Otomatis",
    desc: "Jadwal sholat, pengingat adzan, waktu Tahajud/Dhuha, dan kompas kiblat sesuai posisi Anda.",
    icon: Clock,
    accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  {
    href: "/manasik",
    title: "Ibadah, Manasik & Fiqih",
    desc: "Alur Umroh/Haji, Counter Tawaf/Sa'i/Jumrah, Doa + Audio, Denah SVG, Titipan Doa, Muslimah & Surah.",
    icon: BookOpen,
    accent: "bg-teal-50 text-teal-800 border-teal-200",
  },
  {
    href: "/destinasi",
    title: "Destinasi & Ziarah (32+)",
    desc: "Makkah, Madinah, Jeddah, Thaif, Wali Songo & Umroh Plus + Audio Sirah, Direktori Pintu & Kereta Cepat.",
    icon: MapPin,
    accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  {
    href: "/terjemahan",
    title: "Terjemahan & Suara Arab",
    desc: "Bicara Bahasa Indonesia ke suara Arab, Kamus Ikon Lansia, Angka Arab ٠–٩, Papan Rambu & Pin Frasa.",
    icon: Languages,
    accent: "bg-sky-50 text-sky-800 border-sky-200",
  },
  {
    href: "/tools",
    title: "Alat Bantu & Persiapan",
    desc: "Kartu ID QR, Kontak, Ingat Pintu/Koper, Suar Malam, Cuaca/Minum, Kurs & Budget, Obat, Brankas & Backup.",
    icon: Wrench,
    accent: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    href: "/cek-daerah",
    title: "Cek Daerah & Kota Lain",
    desc: "Cari jadwal sholat 7 hari, kompas arah kiblat, dan cuaca live untuk kota lain di Saudi & Indonesia.",
    icon: Globe2,
    accent: "bg-sky-50 text-sky-800 border-sky-200",
  },
];

interface PinnedArabic {
  id: string;
  indonesian: string;
  arabic: string;
}

export default function HomePage() {
  const { location, refreshGps } = useAutoLocation();
  const [now, setNow] = useState<Date | null>(null);
  const [sosCount, setSosCount] = useState<number>(0);
  const [announcements, setAnnouncements] = useState<GroupAnnouncement[]>([]);
  const [weather, setWeather] = useState<{
    temp: number;
    condition: string;
  } | null>(null);

  // Global Quick Search & Pinned Tools / Pinned Arabic Phrases
  const [searchQ, setSearchQ] = useState("");
  const [pinnedToolIds, setPinnedToolIds] = useState<string[]>(
    DEFAULT_PINNED_TOOL_IDS
  );
  const [editingPins, setEditingPins] = useState(false);
  const [pinnedArabic, setPinnedArabic] = useState<PinnedArabic[]>([]);

  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      const savedPins = localStorage.getItem("manasik_pinned_tools_v1");
      if (savedPins) setPinnedToolIds(JSON.parse(savedPins));
      const savedArabic = localStorage.getItem("manasik_pinned_arabic_v1");
      if (savedArabic) setPinnedArabic(JSON.parse(savedArabic));
    } catch {}

    let active = true;
    Promise.all([
      fetch("/api/tracking").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/announcements").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([trackData, annData]) => {
        if (!active) return;
        if (trackData?.pilgrims) {
          setSosCount(
            trackData.pilgrims.filter((p: { status: string }) => p.status === "sos")
              .length
          );
        }
        if (annData?.announcements) {
          setAnnouncements(annData.announcements.slice(0, 2));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/api/weather?lat=${location.lat}&lng=${location.lng}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) setWeather(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.lat, location.lng]);

  const togglePinTool = (id: string) => {
    setPinnedToolIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem("manasik_pinned_tools_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // Global Quick Search Results across tools, destinations, doas, fiqih & phrases
  const searchResults = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (q.length < 2) return [];

    const out: { title: string; subtitle: string; href: string; tag: string }[] = [];

    for (const t of PINNABLE_TOOLS) {
      if (
        t.label.toLowerCase().includes(q) ||
        t.keywords.toLowerCase().includes(q)
      ) {
        out.push({ title: t.label, subtitle: "Alat & Fitur", href: t.href, tag: "Fitur" });
      }
    }
    for (const d of DESTINATIONS) {
      if (
        d.name.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
      ) {
        out.push({
          title: d.name,
          subtitle: `${d.city} • ${d.category}`,
          href: "/destinasi",
          tag: "Destinasi",
        });
      }
    }
    for (const doa of DOA_LIST) {
      if (
        doa.title.toLowerCase().includes(q) ||
        doa.occasion.toLowerCase().includes(q)
      ) {
        out.push({
          title: doa.title,
          subtitle: doa.occasion,
          href: "/manasik?tab=doa",
          tag: "Doa",
        });
      }
    }
    for (const f of FIQIH_FAQ) {
      if (
        f.question.toLowerCase().includes(q) ||
        f.shortAnswer.toLowerCase().includes(q)
      ) {
        out.push({
          title: f.question,
          subtitle: f.shortAnswer,
          href: "/panduan?tab=faq",
          tag: "Fiqih",
        });
      }
    }
    for (const ph of PHRASEBOOK) {
      if (ph.indonesian.toLowerCase().includes(q)) {
        out.push({
          title: ph.indonesian,
          subtitle: ph.transliteration,
          href: "/terjemahan",
          tag: "Arab",
        });
      }
    }
    return out.slice(0, 8);
  }, [searchQ]);

  const schedule = now
    ? computePrayerSchedule(
        location.lat,
        location.lng,
        now,
        location.timeZone,
        location.method
      )
    : null;

  const hijriDate = now ? formatHijriDate(now, location.timeZone) : "Memuat...";
  let cityTime = "--:--:--";
  if (now) {
    try {
      cityTime = new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: location.timeZone,
      }).format(now);
    } catch {
      cityTime = now.toLocaleTimeString("id-ID");
    }
  }

  const activePinnedTools = PINNABLE_TOOLS.filter((t) =>
    pinnedToolIds.includes(t.id)
  );

  return (
    <div className="space-y-5">
      {/* Compact Hero with Auto-Detected Location */}
      <section className="haramain-pattern rounded-3xl p-5 sm:p-7 text-white shadow-lg border border-[#d4af57]/30">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2.5 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#e5c774]/40 text-xs font-medium text-[#f6ecd2]">
                <Sparkles className="w-3.5 h-3.5 text-[#e5c774]" />
                <span>{hijriDate}</span>
              </span>
              {weather ? (
                <Link
                  href="/tools?tab=cuaca"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-white"
                >
                  <ThermometerSun className="w-3.5 h-3.5 text-[#e5c774]" />
                  <span>
                    {weather.temp}°C • {weather.condition}
                  </span>
                </Link>
              ) : null}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
              Assalamu&apos;alaikum, Selamat Beribadah
            </h1>
            <p className="text-sm text-emerald-100/90">
              Lokasi otomatis:{" "}
              <strong className="text-[#e5c774]">{location.name}</strong>
            </p>

            <div className="flex flex-wrap gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => void refreshGps()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#e5c774] text-[#17231e] cursor-pointer"
              >
                <LocateFixed className="w-3.5 h-3.5" />
                <span>Akurkan GPS</span>
              </button>
              <Link
                href="/kiblat"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/15 text-white hover:bg-white/25"
              >
                <span>Kompas Kiblat</span>
              </Link>
              <Link
                href="/cek-daerah"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/15 text-white hover:bg-white/25"
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>Cek Daerah Lain</span>
              </Link>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 sm:p-5 min-w-[260px] space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs text-emerald-100/85">
              <span className="truncate font-semibold">{location.name}</span>
              <span className="font-mono font-semibold text-white shrink-0">
                {cityTime}
              </span>
            </div>

            {schedule?.nextPrayer ? (
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#e5c774] font-semibold">
                  Sholat Berikutnya
                </p>
                <div className="flex items-baseline justify-between gap-3 mt-0.5">
                  <span className="text-2xl font-bold">
                    {schedule.nextPrayer.label}
                  </span>
                  <span className="text-2xl font-mono font-bold text-[#e5c774]">
                    {schedule.nextPrayer.formattedTime}
                  </span>
                </div>
                <p className="text-xs text-emerald-100 mt-0.5">
                  Menuju adzan{" "}
                  <strong className="font-mono text-white">
                    {formatCountdown(schedule.msUntilNext)}
                  </strong>
                </p>
              </div>
            ) : (
              <div className="h-14 flex items-center text-sm text-emerald-100">
                Menghitung waktu sholat...
              </div>
            )}

            <Link
              href="/sholat"
              className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-white text-[#0b4f3a] font-bold text-xs"
            >
              <span>Jadwal Sholat &amp; Pengingat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Global Quick Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#52635c] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQ}
          onChange={(e) => setSearchQ(e.target.value)}
          placeholder="Cari cepat fitur, doa, destinasi, fiqih, atau kata Arab (mis. tawaf, haid, quba, kurs, obat)..."
          className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-white border border-[#e5e0d5] text-sm shadow-xs focus:outline-none focus:border-[#0b4f3a]"
        />
        {searchQ ? (
          <button
            type="button"
            onClick={() => setSearchQ("")}
            aria-label="Hapus pencarian"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#52635c] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : null}

        {searchResults.length > 0 ? (
          <div className="mt-2 bg-white rounded-2xl border border-[#e5e0d5] shadow-lg divide-y divide-[#f0ece3] overflow-hidden">
            {searchResults.map((res, idx) => (
              <Link
                key={`${res.href}-${idx}`}
                href={res.href}
                onClick={() => setSearchQ("")}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#faf8f3]"
              >
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#17231e] truncate">
                    {res.title}
                  </p>
                  <p className="text-xs text-[#52635c] truncate">
                    {res.subtitle}
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0b4f3a] border border-emerald-200 shrink-0">
                  {res.tag}
                </span>
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      {/* Priority SOS & Admin Row */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <Link
          href="/lacak"
          className="group rounded-2xl bg-red-600 hover:bg-red-700 text-white p-4 sm:p-5 shadow-md transition-all flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0 sos-pulse">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg leading-snug">
                Jamaah Tersesat? Tekan SOS
              </h2>
              <p className="text-xs text-red-100 mt-0.5">
                1 ketuk kirim GPS, lantai &amp; permintaan kursi roda.
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 shrink-0 group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          href="/admin"
          className="group rounded-2xl bg-white hover:border-[#0b4f3a] border border-[#e5e0d5] p-4 sm:p-5 shadow-xs transition-all flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6 text-amber-700" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-bold text-base sm:text-lg text-[#17231e] leading-snug">
                  Dashboard Admin / Muthawwif
                </h2>
                {sosCount > 0 ? (
                  <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-red-100 text-red-700">
                    {sosCount} SOS
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-[#52635c] mt-0.5">
                Peta live, jejak GPS, lantai gedung, WA &amp; absensi bus.
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-[#0b4f3a] shrink-0 group-hover:translate-x-1 transition-transform" />
        </Link>
      </section>

      {/* PINNED TOOLS & PINNED ARABIC PHRASES QUICK STRIP */}
      <section className="bg-white rounded-2xl border border-[#e5e0d5] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-bold text-sm sm:text-base text-[#17231e] flex items-center gap-1.5">
            <Pin className="w-4 h-4 text-[#c89b3c]" />
            Akses Cepat Disematkan (Pin Anda)
          </h2>
          <button
            type="button"
            onClick={() => setEditingPins((v) => !v)}
            className="text-xs font-bold text-[#0b4f3a] hover:underline cursor-pointer"
          >
            {editingPins ? "Selesai Atur Pin" : "Atur Pin Fitur"}
          </button>
        </div>

        {editingPins ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {PINNABLE_TOOLS.map((tool) => {
              const pinned = pinnedToolIds.includes(tool.id);
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => togglePinTool(tool.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    pinned
                      ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                      : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5]"
                  }`}
                >
                  <Pin className="w-3 h-3" />
                  {tool.label}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {activePinnedTools.length === 0 ? (
              <p className="text-xs text-[#52635c]">
                Belum ada fitur di-pin. Klik &ldquo;Atur Pin Fitur&rdquo; untuk
                menyematkan alat favorit Anda.
              </p>
            ) : (
              activePinnedTools.map((tool) => (
                <Link
                  key={tool.id}
                  href={tool.href}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] hover:border-[#0b4f3a] text-xs font-bold text-[#17231e]"
                >
                  <Pin className="w-3 h-3 text-[#c89b3c]" />
                  <span>{tool.label}</span>
                </Link>
              ))
            )}
          </div>
        )}

        {/* Quick Play Pinned Arabic Phrases right from Home! */}
        {pinnedArabic.length > 0 ? (
          <div className="pt-2 border-t border-[#f0ece3] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#8a6518]">
                📌 Frasa Arab Favorit Anda:
              </span>
              <Link href="/terjemahan" className="text-[#0b4f3a] font-bold">
                Kelola →
              </Link>
            </div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {pinnedArabic.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => void playSpeech(p.arabic, "ar")}
                  className="shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs font-bold text-[#0b4f3a] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="max-w-[180px] truncate">{p.indonesian}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* Group Announcements */}
      {announcements.length > 0 ? (
        <section className="bg-white rounded-2xl border border-[#e5e0d5] p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-sm sm:text-base text-[#17231e] flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#c89b3c]" />
              Pengumuman Rombongan
            </h2>
            <Link
              href="/lacak"
              className="text-xs font-bold text-[#0b4f3a] hover:underline"
            >
              Titik Kumpul →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className={`rounded-xl p-3.5 border space-y-1 ${
                  ann.priority === "penting"
                    ? "bg-amber-50/80 border-amber-300"
                    : "bg-[#faf8f3] border-[#e5e0d5]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs sm:text-sm text-[#17231e]">
                    {ann.title}
                  </span>
                  {ann.scheduleTime ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#e5e0d5] text-[#0b4f3a] shrink-0">
                      {ann.scheduleTime}
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-[#52635c] leading-relaxed">
                  {ann.message}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Clean 6 Main Hubs Grid */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-[#17231e]">
          Menu Utama Manasik Kit
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {MAIN_HUBS.map((hub) => {
            const Icon = hub.icon;
            return (
              <Link
                key={hub.href}
                href={hub.href}
                className="group bg-white rounded-2xl p-5 border border-[#e5e0d5] hover:border-[#0b4f3a]/60 hover:shadow-md transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${hub.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-[#17231e] group-hover:text-[#0b4f3a]">
                      {hub.title}
                    </h3>
                    <p className="text-xs text-[#52635c] mt-1 leading-relaxed">
                      {hub.desc}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-end text-xs font-bold text-[#0b4f3a] gap-1">
                  <span>Buka</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
