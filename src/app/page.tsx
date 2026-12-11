"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  BookOpen,
  Briefcase,
  CalendarClock,
  CheckSquare,
  Clock,
  Compass,
  CreditCard,
  DoorOpen,
  Flashlight,
  Globe2,
  HeartHandshake,
  Landmark,
  Languages,
  LocateFixed,
  MapPin,
  Megaphone,
  Radio,
  RotateCw,
  ShieldAlert,
  Sparkles,
  ThermometerSun,
  Wallet,
} from "lucide-react";
import {
  computePrayerSchedule,
  formatCountdown,
  formatHijriDate,
} from "@/lib/prayer";
import { useAutoLocation } from "@/lib/useAutoLocation";
import type { GroupAnnouncement } from "@/lib/announcements-store";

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
        desc: "Peta live rombongan, alarm suara SOS, deteksi baterai/offline, QR gabung rombongan & papan pengumuman.",
        icon: ShieldAlert,
        accent: "bg-amber-50 text-amber-800 border-amber-200",
        tag: "Admin",
      },
      {
        href: "/tools?tab=pintu",
        title: "Ingat Pintu, Sandal & Parkir Bus",
        desc: "Simpan 1-ketuk nomor pintu masuk masjid, rak sandal, atau bus rombongan + foto & arah kembali.",
        icon: DoorOpen,
        accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
        tag: "Baru",
      },
      {
        href: "/tools?tab=suar",
        title: "Suar Layar Malam & Ceklis Masjid",
        desc: "Lightstick layar HP berkedip penanda rombongan di malam hari + ceklis 3 detik Silent HP masuk masjid.",
        icon: Flashlight,
        accent: "bg-amber-50 text-amber-800 border-amber-200",
        tag: "Baru",
      },
    ],
  },
  {
    title: "Ibadah & Panduan Manasik",
    subtitle: "Tuntunan lengkap selama di Makkah, Madinah & kota asal",
    items: [
      {
        href: "/sholat",
        title: "Jadwal Sholat Otomatis",
        desc: "Otomatis tahu posisi Anda tanpa pilih kota manual, lengkap hitung mundur & alarm pengingat.",
        icon: Clock,
        accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
      },
      {
        href: "/cek-daerah",
        title: "Cek Daerah & Kota Lain",
        desc: "Cari jadwal sholat 7 hari ke depan, arah kiblat, dan cuaca live kota mana pun di Saudi & Indonesia.",
        icon: Globe2,
        accent: "bg-sky-50 text-sky-800 border-sky-200",
        tag: "Baru",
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
        title: "Manasik, Miqat, Dam & Doa",
        desc: "Alur Umroh & Haji, panduan 5 titik Miqat, kalkulator Dam/Fidyah, dan kumpulan doa + audio.",
        icon: BookOpen,
        accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
      },
      {
        href: "/ibadah",
        title: "Titipan Doa, Tasbih, Jenazah & Kuis",
        desc: "Buku Titipan Doa keluarga, tasbih & dzikir pagi/petang, panduan Sholat Jenazah/Pesawat, Raudhah, Khatam & Kuis.",
        icon: HeartHandshake,
        accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
        tag: "Lengkap",
      },
      {
        href: "/panduan",
        title: "Fiqih Darurat, Denah SVG & Jumrah",
        desc: "Denah interaktif Masjidil Haram/Nabawi, FAQ fiqih mendadak, panduan haid Muslimah, glosarium & counter Jumrah.",
        icon: BookMarked,
        accent: "bg-teal-50 text-teal-800 border-teal-200",
        tag: "Baru",
      },
      {
        href: "/ziarah",
        title: "Ziarah Wali Songo, Tahlil & Surah",
        desc: "Direktori ziarah Nusantara & Umroh Plus (Turki/Aqsha/Mesir), panduan ziarah kubur, surah offline & doa pulang.",
        icon: Landmark,
        accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
        tag: "Baru",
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
    title: "Komunikasi, Ziarah & Kesehatan",
    subtitle: "Mempermudah aktivitas sehari-hari di Tanah Suci",
    items: [
      {
        href: "/terjemahan",
        title: "Terjemahan & Suara ID ↔ Arab",
        desc: "Bicara Bahasa Indonesia (mikrofon) langsung terjemah ke suara Arab + Buku Frasa offline.",
        icon: Languages,
        accent: "bg-sky-50 text-sky-800 border-sky-200",
        tag: "Voice",
      },
      {
        href: "/destinasi",
        title: "Destinasi, Pintu & Kereta Cepat",
        desc: "Ziarah dengan Audio Guide Sirah, direktori pintu Masjidil Haram/Nabawi, Kereta Cepat & tarif wajar taksi.",
        icon: MapPin,
        accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
      },
      {
        href: "/perjalanan",
        title: "Budget, Bagasi, Obat & Jurnal",
        desc: "Kalkulator tawar-menawar Arab, berat koper oleh-oleh, jadwal obat lansia + P3K Arab, jurnal & kabar aman WA.",
        icon: Briefcase,
        accent: "bg-amber-50 text-amber-800 border-amber-200",
        tag: "Lengkap",
      },
      {
        href: "/persiapan",
        title: "Countdown, Brankas, SIM & Tabungan",
        desc: "Hitung mundur berangkat, brankas scan dokumen offline di HP, panduan SIM/Nusuk, tabungan & backup JSON.",
        icon: CalendarClock,
        accent: "bg-sky-50 text-sky-800 border-sky-200",
        tag: "Baru",
      },
      {
        href: "/tools?tab=cuaca",
        title: "Cuaca Panas & Pengingat Minum",
        desc: "Pantau suhu live Makkah/Madinah, peringatan Heatstroke & pengingat minum air Zamzam berkala.",
        icon: ThermometerSun,
        accent: "bg-orange-50 text-orange-800 border-orange-200",
        tag: "Baru",
      },
      {
        href: "/tools?tab=idcard",
        title: "Kartu ID Digital, QR & Darurat",
        desc: "Kartu identitas bilingual Indonesia–Arab dengan QR Code + hotline darurat Arab Saudi.",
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
  const { location, refreshGps } = useAutoLocation();
  const [now, setNow] = useState<Date | null>(null);
  const [sosCount, setSosCount] = useState<number>(0);
  const [announcements, setAnnouncements] = useState<GroupAnnouncement[]>([]);
  const [weather, setWeather] = useState<{
    temp: number;
    condition: string;
    advisory: { level: string; label: string };
  } | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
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

  return (
    <div className="space-y-6">
      {/* Hero Banner with Auto-Detected Location */}
      <section className="haramain-pattern rounded-3xl p-6 sm:p-8 text-white shadow-lg border border-[#d4af57]/30 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#e5c774]/40 text-xs font-medium text-[#f6ecd2]">
                <Sparkles className="w-3.5 h-3.5 text-[#e5c774]" />
                <span>{hijriDate}</span>
              </span>
              {weather ? (
                <Link
                  href="/tools?tab=cuaca"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-white hover:bg-white/25"
                >
                  <ThermometerSun className="w-3.5 h-3.5 text-[#e5c774]" />
                  <span>
                    {weather.temp}°C • {weather.condition}
                  </span>
                </Link>
              ) : null}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
              Assalamu&apos;alaikum, Selamat Menunaikan Ibadah
            </h1>
            <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed">
              Lokasi Anda terdeteksi otomatis di{" "}
              <strong className="text-[#e5c774]">{location.name}</strong>. Semua
              panduan ibadah, pelacakan jamaah, terjemahan suara Arab, dan alat
              bantu siap dipakai kapan saja.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => void refreshGps()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#e5c774] text-[#17231e] hover:bg-[#edd48c] cursor-pointer"
              >
                <LocateFixed className="w-3.5 h-3.5" />
                <span>Perbarui Lokasi GPS</span>
              </button>
              <Link
                href="/cek-daerah"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/15 text-white hover:bg-white/25"
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>Cek Daerah Lain</span>
              </Link>
            </div>
          </div>

          {/* Live Next Prayer Card */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 min-w-[270px] space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs text-emerald-100/85">
              <span className="truncate font-semibold">{location.name}</span>
              <span className="font-mono font-semibold text-white shrink-0">
                {cityTime}
              </span>
            </div>

            {schedule?.nextPrayer ? (
              <div>
                <p className="text-xs uppercase tracking-wider text-[#e5c774] font-semibold">
                  Sholat Berikutnya (Otomatis)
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
              <span>Jadwal Lengkap &amp; Pengingat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Group Announcements & Daily Schedule Board from Admin */}
      {announcements.length > 0 ? (
        <section className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#c89b3c]" />
              Pengumuman &amp; Jadwal Harian Rombongan
            </h2>
            <Link
              href="/lacak"
              className="text-xs font-bold text-[#0b4f3a] hover:underline"
            >
              Lihat Titik Kumpul →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className={`rounded-xl p-4 border space-y-1 ${
                  ann.priority === "penting"
                    ? "bg-amber-50/80 border-amber-300"
                    : "bg-[#faf8f3] border-[#e5e0d5]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#17231e]">
                    {ann.title}
                  </span>
                  {ann.scheduleTime ? (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#e5e0d5] text-[#0b4f3a] shrink-0">
                      {ann.scheduleTime}
                    </span>
                  ) : null}
                </div>
                <p className="text-xs sm:text-sm text-[#52635c] leading-relaxed">
                  {ann.message}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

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
                Pantau peta live, alarm suara SOS, QR gabung rombongan &amp;
                kirim pengumuman.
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
