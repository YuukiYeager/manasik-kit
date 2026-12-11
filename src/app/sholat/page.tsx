"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  BellOff,
  CheckCircle2,
  Clock,
  Globe2,
  LocateFixed,
  RefreshCw,
  ThermometerSun,
  Volume2,
} from "lucide-react";
import {
  type PrayerKey,
  computePrayerSchedule,
  formatCountdown,
  formatHijriDate,
  getMethodLabel,
} from "@/lib/prayer";
import { useAutoLocation } from "@/lib/useAutoLocation";
import HubSubNav from "@/components/HubSubNav";

interface WeatherData {
  temp: number;
  feelsLike: number;
  condition: string;
  advisory: { level: "safe" | "caution" | "extreme"; label: string; tip: string };
}

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.28;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.6);
    });
  } catch {
    // ignore
  }
}

export default function SholatPage() {
  const { location, detecting, statusNote, refreshGps } = useAutoLocation();
  const [refreshingGps, setRefreshingGps] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const [leadMinutes, setLeadMinutes] = useState<number>(10);
  const [reminders, setReminders] = useState<Record<PrayerKey, boolean>>({
    fajr: true,
    sunrise: false,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  });
  const [notifPermission, setNotifPermission] = useState<string>("default");
  const [alertBanner, setAlertBanner] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const firedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    try {
      const saved = localStorage.getItem("manasik_prayer_reminders");
      if (saved) setReminders(JSON.parse(saved));
      const savedLead = localStorage.getItem("manasik_prayer_lead");
      if (savedLead) setLeadMinutes(Number(savedLead));
    } catch {
      // ignore
    }
    if (typeof Notification !== "undefined") {
      setNotifPermission(Notification.permission);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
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

  const schedule = computePrayerSchedule(
    location.lat,
    location.lng,
    now,
    location.timeZone,
    location.method
  );

  useEffect(() => {
    for (const item of schedule.items) {
      if (!item.isReminderEligible || !reminders[item.key]) continue;
      const diffSec = Math.floor((item.time.getTime() - now.getTime()) / 1000);
      const triggerSec = leadMinutes * 60;
      const keyExact = `${item.key}-${item.time.toDateString()}-${leadMinutes}`;

      if (
        diffSec <= triggerSec &&
        diffSec >= triggerSec - 5 &&
        !firedRef.current.has(keyExact)
      ) {
        firedRef.current.add(keyExact);
        const msg =
          leadMinutes === 0
            ? `Waktu Sholat ${item.label} (${item.formattedTime}) telah masuk di ${location.name}.`
            : `${leadMinutes} menit lagi menuju waktu Sholat ${item.label} (${item.formattedTime}) — ${location.name}.`;
        setAlertBanner(msg);
        playGentleChime();
        if (
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
        ) {
          new Notification(`Pengingat Sholat ${item.label}`, {
            body: msg,
            icon: "/icon.svg",
          });
        }
      }
    }
  }, [now, schedule.items, reminders, leadMinutes, location.name]);

  const toggleReminder = (key: PrayerKey) => {
    setReminders((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem("manasik_prayer_reminders", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const changeLeadMinutes = (minutes: number) => {
    setLeadMinutes(minutes);
    try {
      localStorage.setItem("manasik_prayer_lead", String(minutes));
    } catch {
      // ignore
    }
  };

  const requestNotificationPermission = async () => {
    if (typeof Notification === "undefined") {
      setAlertBanner(
        "Browser ini tidak mendukung notifikasi sistem, namun pengingat suara di dalam aplikasi tetap aktif."
      );
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === "granted") {
      playGentleChime();
      setAlertBanner("Notifikasi pengingat sholat berhasil diaktifkan!");
    }
  };

  const handleManualGpsRefresh = async () => {
    setRefreshingGps(true);
    await refreshGps();
    setRefreshingGps(false);
  };

  const hijri = formatHijriDate(now, location.timeZone);
  let clockNow = "--:--:--";
  let saudiClock = "--:--";
  let wibClock = "--:--";
  let dhuhaRange = "--:-- – --:--";
  let tahajudStart = "--:--";
  try {
    clockNow = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: location.timeZone,
    }).format(now);

    const hmFmt = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: location.timeZone,
    });
    saudiClock = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Riyadh",
    }).format(now);
    wibClock = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    }).format(now);

    const sunrise = schedule.items.find((i) => i.key === "sunrise")?.time;
    const dhuhr = schedule.items.find((i) => i.key === "dhuhr")?.time;
    const maghrib = schedule.items.find((i) => i.key === "maghrib")?.time;
    const fajr = schedule.items.find((i) => i.key === "fajr")?.time;

    if (sunrise && dhuhr) {
      const dhuhaStart = new Date(sunrise.getTime() + 15 * 60 * 1000);
      const dhuhaEnd = new Date(dhuhr.getTime() - 10 * 60 * 1000);
      dhuhaRange = `${hmFmt.format(dhuhaStart)} – ${hmFmt.format(dhuhaEnd)}`;
    }
    if (maghrib && fajr) {
      const nextFajrMs =
        fajr.getTime() <= maghrib.getTime()
          ? fajr.getTime() + 24 * 60 * 60 * 1000
          : fajr.getTime();
      const nightDuration = nextFajrMs - maghrib.getTime();
      const lastThirdStart = new Date(
        maghrib.getTime() + Math.round((nightDuration * 2) / 3)
      );
      tahajudStart = hmFmt.format(lastThirdStart);
    }
  } catch {
    clockNow = now.toLocaleTimeString("id-ID");
  }

  return (
    <div className="space-y-5">
      <HubSubNav group="sholat" />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
            <Clock className="w-6 h-6 text-[#0b4f3a]" />
            Jadwal Sholat Otomatis
          </h1>
          <p className="text-sm text-[#52635c]">
            Lokasi &amp; metode hisab terdeteksi otomatis sesuai posisi Anda
            sekarang tanpa perlu memilih kota manual.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleManualGpsRefresh()}
            disabled={refreshingGps}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b4f3a] text-white text-sm font-semibold hover:bg-[#0f6b4e] transition-colors cursor-pointer disabled:opacity-60"
          >
            {refreshingGps ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <LocateFixed className="w-4 h-4" />
            )}
            <span>Akurkan GPS</span>
          </button>

          <Link
            href="/cek-daerah"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#e5e0d5] hover:border-[#0b4f3a] text-[#0b4f3a] text-sm font-bold transition-colors"
          >
            <Globe2 className="w-4 h-4" />
            <span>Cek Daerah Lain</span>
          </Link>
        </div>
      </div>

      {/* Auto-Detected Location Status Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50/80 border border-emerald-200 px-4 py-2.5 rounded-xl text-xs">
        <span className="font-semibold text-emerald-950 flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              detecting ? "bg-amber-500 animate-pulse" : "bg-emerald-600"
            }`}
          />
          {statusNote}
        </span>
        <span className="text-emerald-800 font-medium">
          Metode: {getMethodLabel(location.method)}
        </span>
      </div>

      {alertBanner ? (
        <div className="bg-[#f6ecd2] border border-[#c89b3c] text-[#5e430b] rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            <Bell className="w-5 h-5 shrink-0 text-[#8a6518]" />
            <span>{alertBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setAlertBanner(null)}
            className="text-xs font-bold underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      ) : null}

      {/* Next Prayer Hero Card */}
      <div className="haramain-pattern rounded-3xl p-6 text-white shadow-md border border-[#d4af57]/30 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 px-2.5 py-1 rounded-full text-[#f6ecd2]">
            <LocateFixed className="w-3 h-3 text-[#e5c774]" />
            <span>
              {location.source === "gps"
                ? "GPS Presisi Aktif"
                : location.source === "ip"
                  ? "Terdeteksi Otomatis"
                  : "Lokasi Aktif"}
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-bold pt-1">{location.name}</p>
          <p className="text-xs text-emerald-100/85">{location.subtitle}</p>
          <p className="text-sm font-medium text-emerald-50 pt-1">{hijri}</p>
          <div className="flex items-center gap-4 pt-2 flex-wrap">
            <p className="text-3xl font-mono font-bold">{clockNow}</p>
            {weather ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/15 text-xs font-semibold">
                <ThermometerSun className="w-4 h-4 text-[#e5c774]" />
                {weather.temp}°C • {weather.condition}
              </span>
            ) : null}
          </div>
        </div>

        {schedule.nextPrayer ? (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 space-y-2">
            <span className="text-xs uppercase tracking-wider text-[#e5c774] font-semibold">
              Menuju Waktu Sholat Berikutnya
            </span>
            <div className="flex items-baseline justify-between">
              <h2 className="text-2xl font-bold">{schedule.nextPrayer.label}</h2>
              <span className="text-2xl font-mono font-bold text-[#e5c774]">
                {schedule.nextPrayer.formattedTime}
              </span>
            </div>
            <p className="text-sm text-emerald-100">
              Sisa waktu:{" "}
              <strong className="font-mono text-white text-base">
                {formatCountdown(schedule.msUntilNext)}
              </strong>
            </p>
          </div>
        ) : null}
      </div>

      {/* Reminder Controls */}
      <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#0b4f3a]" />
            Pengaturan Pengingat Sholat &amp; Dzikir
          </h2>
          <p className="text-xs text-[#52635c]">
            Aktifkan notifikasi adzan, lalu lanjutkan{" "}
            <Link
              href="/ibadah?tab=tasbih"
              className="font-bold text-[#0b4f3a] underline"
            >
              Dzikir Pagi, Petang &amp; Setelah Sholat + Pengingat →
            </Link>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Waktu pengingat sebelum adzan"
            value={leadMinutes}
            onChange={(e) => changeLeadMinutes(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-[#e5e0d5] text-sm font-medium bg-[#faf8f3]"
          >
            <option value={0}>Tepat waktu adzan</option>
            <option value={10}>10 menit sebelumnya</option>
            <option value={15}>15 menit sebelumnya</option>
            <option value={30}>30 menit sebelumnya</option>
          </select>

          <button
            type="button"
            onClick={() => {
              playGentleChime();
              setAlertBanner("Tes nada pengingat sholat berbunyi dengan baik.");
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#e5e0d5] bg-white hover:bg-[#faf8f3] text-sm font-semibold cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#0b4f3a]" />
            Tes Suara
          </button>

          {notifPermission !== "granted" ? (
            <button
              type="button"
              onClick={requestNotificationPermission}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#c89b3c] text-white text-sm font-semibold hover:bg-[#b5892f] cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              Aktifkan Notifikasi HP
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
              <CheckCircle2 className="w-4 h-4" />
              Notifikasi Aktif
            </span>
          )}
        </div>
      </div>

      {/* Prayer Times List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {schedule.items.map((item) => {
          const isNext = schedule.nextPrayer?.key === item.key;
          const isReminderOn = reminders[item.key];
          return (
            <div
              key={item.key}
              className={`rounded-2xl p-5 border transition-all flex items-center justify-between gap-3 ${
                isNext
                  ? "bg-emerald-50/90 border-[#0b4f3a] shadow-sm"
                  : "bg-white border-[#e5e0d5]"
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base text-[#17231e]">
                    {item.label}
                  </span>
                  <span className="font-arabic text-base text-[#0b4f3a]">
                    {item.arabicLabel}
                  </span>
                </div>
                <p className="text-2xl font-mono font-bold text-[#0b4f3a] mt-1">
                  {item.formattedTime}
                </p>
                {isNext ? (
                  <span className="inline-block mt-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#0b4f3a] text-white">
                    Berikutnya
                  </span>
                ) : null}
              </div>

              {item.isReminderEligible ? (
                <button
                  type="button"
                  onClick={() => toggleReminder(item.key)}
                  aria-label={`Ubah pengingat sholat ${item.label}`}
                  className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                    isReminderOn
                      ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                      : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5]"
                  }`}
                >
                  {isReminderOn ? (
                    <Bell className="w-5 h-5" />
                  ) : (
                    <BellOff className="w-5 h-5" />
                  )}
                </button>
              ) : (
                <span className="text-xs text-[#52635c] font-medium px-2.5 py-1 rounded-lg bg-[#faf8f3]">
                  Info Terbit
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Tahajud, Dhuha & Dual Clock Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4">
          <p className="text-xs font-bold text-[#8a6518]">
            Sepertiga Malam (Tahajud)
          </p>
          <p className="text-xl font-mono font-extrabold text-[#0b4f3a] mt-1">
            Mulai {tahajudStart}
          </p>
          <p className="text-[11px] text-[#52635c] mt-0.5">
            Waktu paling mustajab untuk Tahajud hingga menjelang Subuh.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4">
          <p className="text-xs font-bold text-[#0b4f3a]">Waktu Sholat Dhuha</p>
          <p className="text-xl font-mono font-extrabold text-[#17231e] mt-1">
            {dhuhaRange}
          </p>
          <p className="text-[11px] text-[#52635c] mt-0.5">
            15 menit setelah Syuruq hingga 10 menit sebelum Dzuhur.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4">
          <p className="text-xs font-bold text-[#52635c]">
            Jam Ganda (Saudi ↔ WIB)
          </p>
          <div className="flex items-baseline gap-3 mt-1 font-mono">
            <span className="text-lg font-extrabold text-[#0b4f3a]">
              {saudiClock} WAS
            </span>
            <span className="text-xs text-[#52635c]">|</span>
            <span className="text-lg font-extrabold text-[#8a6518]">
              {wibClock} WIB
            </span>
          </div>
          <p className="text-[11px] text-[#52635c] mt-0.5">
            Selisih WIB +4 jam dari Waktu Arab Saudi.
          </p>
        </div>
      </div>

      {/* Dedicated link card for checking another city */}
      <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="font-bold text-base text-[#17231e]">
            Ingin Cek Jadwal Sholat, Kiblat &amp; Cuaca di Kota/Daerah Lain?
          </h3>
          <p className="text-xs sm:text-sm text-[#52635c] mt-0.5">
            Cari kota mana pun di Arab Saudi atau Indonesia (Makkah, Madinah,
            Jeddah, Jakarta, Surabaya, dll.) lengkap dengan jadwal 7 hari ke
            depan.
          </p>
        </div>
        <Link
          href="/cek-daerah"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#f6ecd2] text-[#7a5811] hover:bg-[#efe0b8] font-bold text-sm shrink-0"
        >
          <Globe2 className="w-4 h-4" />
          <span>Buka Tool Cek Daerah</span>
        </Link>
      </div>
    </div>
  );
}
