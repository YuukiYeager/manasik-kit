"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckSquare,
  Clock,
  Compass,
  CreditCard,
  Languages,
  MapPin,
  Radio,
  RotateCw,
  ShieldAlert,
  Sparkles,
  Wallet,
} from "lucide-react";
import {
  PRESET_CITIES,
  computePrayerSchedule,
  formatCountdown,
  formatHijriDate,
} from "@/lib/prayer";

const TOOL_GROUPS = [
  {
    title: "Keamanan & Pelacakan Jamaah",
    subtitle: "Cegah & temukan jamaah tersesat secara akurat hingga lantai gedung",
    items: [
      {
        href: "/lacak",
        title: "Lacak & Tombol SOS Jamaah",
        desc: "Kirim lokasi GPS, deteksi lantai/gedung otomatis, pilih nomor pintu & foto sekitar jika tersesat.",
        icon: Radio,
        accent: "bg-red-50 text-red-700 border-red-200",
        tag: "Prioritas",
      },
      {
        href: "/admin",
        title: "Dashboard Admin / Muthawwif",
        desc: "Peta live seluruh rombongan, alarm SOS, info gedung & lantai, rute Google Maps, dan atur titik kumpul.",
        icon: ShieldAlert,
        accent: "bg-amber-50 text-amber-800 border-amber-200",
        tag: "Admin",
      },
    ],
  },
  {
    title: "Ibadah & Panduan Manasik",
    subtitle: "Tuntunan lengkap selama di Makkah & Madinah",
    items: [
      {
        href: "/sholat",
        title: "Jadwal Sholat & Pengingat",
        desc: "Waktu sholat Makkah, Madinah, atau GPS lokal lengkap dengan hitung mundur & alarm pengingat.",
        icon: Clock,
        accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
      },
      {
        href: "/kiblat",
        title: "Kompas Arah Kiblat",
        desc: "Penunjuk arah Ka'bah real-time dengan sensor kompas HP, sudut derajat, dan jarak ke Makkah.",
        icon: Compass,
        accent: "bg-teal-50 text-teal-800 border-teal-200",
      },
      {
        href: "/manasik",
        title: "Panduan Manasik & Doa",
        desc: "Alur Umroh & Haji langkah demi langkah, larangan ihram, serta kumpulan doa Arab, Latin & Audio.",
        icon: BookOpen,
        accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
      },
      {
        href: "/manasik?tab=counter",
        title: "Counter Tawaf & Sa'i Digital",
        desc: "Penghitung 7 putaran Tawaf & 7 lintasan Shafa–Marwah dengan getar & doa khusus per putaran.",
        icon: RotateCw,
        accent: "bg-amber-50 text-amber-800 border-amber-200",
      },
    ],
  },
  {
    title: "Komunikasi, Ziarah & Alat Bantu",
    subtitle: "Mempermudah aktivitas sehari-hari di Tanah Suci",
    items: [
      {
        href: "/terjemahan",
        title: "Terjemahan ID ↔ Arab + Audio",
        desc: "Terjemahkan kalimat langsung + Buku Frasa Cepat siap pakai dengan suara Arab & layar penuh.",
        icon: Languages,
        accent: "bg-sky-50 text-sky-800 border-sky-200",
      },
      {
        href: "/destinasi",
        title: "Destinasi & Rekomendasi",
        desc: "Tempat ziarah, kuliner halal & Indonesia, pasar oleh-oleh, dan RS terdekat di Makkah, Madinah & Jeddah.",
        icon: MapPin,
        accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
      },
      {
        href: "/tools?tab=idcard",
        title: "Kartu ID Digital & Darurat",
        desc: "Kartu identitas bilingual Indonesia–Arab (Hotel, Kloter, WA Muthawwif) + hotline darurat Saudi.",
        icon: CreditCard,
        accent: "bg-rose-50 text-rose-800 border-rose-200",
      },
      {
        href: "/tools?tab=kurs",
        title: "Konverter Riyal (SAR ↔ IDR)",
        desc: "Hitung cepat harga belanja & taksi dari Riyal Saudi ke Rupiah dengan tombol nominal cepat.",
        icon: Wallet,
        accent: "bg-amber-50 text-amber-800 border-amber-200",
      },
      {
        href: "/tools?tab=checklist",
        title: "Checklist Perlengkapan",
        desc: "Daftar ceklis bawaan Haji & Umroh khusus Pria/Wanita agar tidak ada dokumen atau obat yang tertinggal.",
        icon: CheckSquare,
        accent: "bg-teal-50 text-teal-800 border-teal-200",
      },
    ],
  },
];

export default function HomePage() {
  const [cityId, setCityId] = useState("makkah");
  const [now, setNow] = useState<Date | null>(null);
  const [sosCount, setSosCount] = useState<number>(0);

  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/tracking")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.pilgrims) return;
        const count = data.pilgrims.filter(
          (p: { status: string }) => p.status === "sos"
        ).length;
        setSosCount(count);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const city =
    PRESET_CITIES.find((c) => c.id === cityId) ?? PRESET_CITIES[0];

  const schedule = now
    ? computePrayerSchedule(city.lat, city.lng, now, city.timeZone, city.method)
    : null;

  const hijriDate = now ? formatHijriDate(now, city.timeZone) : "Memuat...";
  const cityTime = now
    ? new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: city.timeZone,
      }).format(now)
    : "--:--:--";

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="haramain-pattern rounded-3xl p-6 sm:p-8 text-white shadow-lg border border-[#d4af57]/30 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#e5c774]/40 text-xs font-medium text-[#f6ecd2]">
              <Sparkles className="w-3.5 h-3.5 text-[#e5c774]" />
              <span>{hijriDate}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
              Assalamu&apos;alaikum, Selamat Menunaikan Ibadah di Tanah Suci
            </h1>
            <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed">
              Semua panduan ibadah, arah kiblat, terjemahan Arab, destinasi
              ziarah, dan pelacakan jamaah darurat dalam satu genggaman.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {PRESET_CITIES.slice(0, 3).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setCityId(preset.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    city.id === preset.id
                      ? "bg-[#e5c774] text-[#17231e]"
                      : "bg-white/10 text-emerald-100 hover:bg-white/20"
                  }`}
                >
                  {preset.id === "makkah"
                    ? "Makkah"
                    : preset.id === "madinah"
                      ? "Madinah"
                      : "Jeddah"}
                </button>
              ))}
            </div>
          </div>

          {/* Live Next Prayer Card */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 min-w-[260px] space-y-3">
            <div className="flex items-center justify-between text-xs text-emerald-100/80">
              <span>{city.name}</span>
              <span className="font-mono font-semibold text-white">
                {cityTime}
              </span>
            </div>

            {schedule?.nextPrayer ? (
              <div>
                <p className="text-xs uppercase tracking-wider text-[#e5c774] font-semibold">
                  Sholat Berikutnya
                </p>
                <div className="flex items-baseline justify-between gap-3 mt-1">
                  <span className="text-2xl font-bold">
                    {schedule.nextPrayer.label}
                  </span>
                  <span className="text-2xl font-mono font-bold text-[#e5c774]">
                    {schedule.nextPrayer.formattedTime}
                  </span>
                </div>
                <p className="text-xs text-emerald-100 mt-1">
                  Menuju adzan dalam{" "}
                  <strong className="font-mono text-white">
                    {formatCountdown(schedule.msUntilNext)}
                  </strong>
                </p>
              </div>
            ) : (
              <div className="h-16 flex items-center text-sm text-emerald-100">
                Menghitung waktu sholat...
              </div>
            )}

            <Link
              href="/sholat"
              className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-white text-[#0b4f3a] font-semibold text-xs hover:bg-emerald-50 transition-colors"
            >
              <span>Lihat Jadwal Lengkap &amp; Pengingat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Emergency Lost Pilgrim / SOS Quick Banner */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/lacak"
          className="group rounded-2xl bg-red-600 hover:bg-red-700 text-white p-5 shadow-md transition-all flex items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0 sos-pulse">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg leading-snug">
                Jamaah Tersesat? Tekan SOS
              </h2>
              <p className="text-xs sm:text-sm text-red-100 mt-0.5">
                Kirim lokasi GPS, lantai gedung &amp; nomor pintu langsung ke
                Admin/Muthawwif.
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 shrink-0 group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          href="/admin"
          className="group rounded-2xl bg-white hover:border-[#0b4f3a] border border-[#e5e0d5] p-5 shadow-xs transition-all flex items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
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
                    {sosCount} SOS Aktif
                  </span>
                ) : null}
              </div>
              <p className="text-xs sm:text-sm text-[#52635c] mt-0.5">
                Pantau peta live rombongan, lihat lantai/gedung jamaah &amp; atur
                titik kumpul.
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-[#0b4f3a] shrink-0 group-hover:translate-x-1 transition-transform" />
        </Link>
      </section>

      {/* All Tools Categorized Grid */}
      {TOOL_GROUPS.map((group) => (
        <section key={group.title} className="space-y-3">
          <div>
            <h2 className="text-lg font-bold text-[#17231e]">{group.title}</h2>
            <p className="text-xs sm:text-sm text-[#52635c]">{group.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {group.items.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group bg-white rounded-2xl p-5 border border-[#e5e0d5] hover:border-[#0b4f3a]/50 hover:shadow-md transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center ${tool.accent}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      {"tag" in tool && tool.tag ? (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#f6ecd2] text-[#8a6518]">
                          {tool.tag}
                        </span>
                      ) : null}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-[#17231e] group-hover:text-[#0b4f3a] transition-colors">
                        {tool.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#52635c] mt-1 leading-relaxed">
                        {tool.desc}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center text-xs font-semibold text-[#0b4f3a] gap-1 pt-1">
                    <span>Buka Fitur</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
