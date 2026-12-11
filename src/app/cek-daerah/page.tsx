"use client";

import React, { useEffect, useState } from "react";
import {
  Calendar,
  Compass,
  Droplets,
  Globe2,
  Search,
  Star,
  ThermometerSun,
  Wind,
} from "lucide-react";
import {
  PRESET_CITIES,
  type DetectedLocation,
  computeMultiDaySchedule,
  computePrayerSchedule,
  computeQiblaInfo,
  formatCountdown,
  formatHijriDate,
  getMethodLabel,
} from "@/lib/prayer";
import HubSubNav from "@/components/HubSubNav";

interface WeatherInfo {
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  advisory: { level: "safe" | "caution" | "extreme"; label: string; tip: string };
}

export default function CekDaerahPage() {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<DetectedLocation[]>(PRESET_CITIES);
  const [selected, setSelected] = useState<DetectedLocation>(PRESET_CITIES[0]);
  const [favorites, setFavorites] = useState<DetectedLocation[]>([]);
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("manasik_fav_cities");
      if (saved) setFavorites(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/api/weather?lat=${selected.lat}&lng=${selected.lng}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) setWeather(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selected.lat, selected.lng]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setResults(PRESET_CITIES);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(
        `/api/location/search?q=${encodeURIComponent(query.trim())}`
      );
      if (res.ok) {
        const data = (await res.json()) as { results: DetectedLocation[] };
        setResults(data.results || []);
      }
    } finally {
      setSearching(false);
    }
  };

  const isFavorite = favorites.some(
    (f) => f.name === selected.name && Math.abs(f.lat - selected.lat) < 0.05
  );

  const toggleFavorite = () => {
    setFavorites((prev) => {
      const exists = prev.some(
        (f) => f.name === selected.name && Math.abs(f.lat - selected.lat) < 0.05
      );
      const next = exists
        ? prev.filter(
            (f) =>
              !(f.name === selected.name && Math.abs(f.lat - selected.lat) < 0.05)
          )
        : [selected, ...prev].slice(0, 8);
      try {
        localStorage.setItem("manasik_fav_cities", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const schedule = computePrayerSchedule(
    selected.lat,
    selected.lng,
    now,
    selected.timeZone,
    selected.method
  );
  const weekSchedule = computeMultiDaySchedule(
    selected.lat,
    selected.lng,
    selected.timeZone,
    selected.method,
    7
  );
  const qibla = computeQiblaInfo(selected.lat, selected.lng);
  const hijri = formatHijriDate(now, selected.timeZone);

  let localClock = "--:--:--";
  try {
    localClock = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: selected.timeZone,
    }).format(now);
  } catch {
    localClock = now.toLocaleTimeString("id-ID");
  }

  return (
    <div className="space-y-5">
      <HubSubNav group="sholat" />
      <div>
        <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
          <Globe2 className="w-6 h-6 text-[#0b4f3a]" />
          Cek Daerah &amp; Kota Lain
        </h1>
        <p className="text-sm text-[#52635c]">
          Cari kota mana pun (Arab Saudi, Indonesia, maupun kota transit) untuk
          melihat jadwal sholat hari ini, 7 hari ke depan, arah kiblat, dan
          cuaca live.
        </p>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={handleSearch}
        className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-3"
      >
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#52635c] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ketik nama kota/daerah... (mis. Madinah, Taif, Surabaya, Medan, Istanbul, Dubai)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-sm focus:outline-none focus:border-[#0b4f3a]"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-5 py-2.5 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
          >
            {searching ? "Mencari..." : "Cari"}
          </button>
        </div>

        {/* Saved Favorites */}
        {favorites.length > 0 ? (
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase text-[#8a6518]">
              ★ Kota Favorit Anda
            </p>
            <div className="flex flex-wrap gap-1.5">
              {favorites.map((city) => (
                <button
                  key={`fav-${city.name}-${city.lat}`}
                  type="button"
                  onClick={() => setSelected(city)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    selected.name === city.name
                      ? "bg-[#c89b3c] text-white border-[#c89b3c]"
                      : "bg-[#f6ecd2]/60 text-[#7a5811] border-[#e5c774]"
                  }`}
                >
                  ★ {city.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* Search / Preset Results */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase text-[#52635c]">
            {query.trim() ? "Hasil Pencarian Daerah" : "Kota Populer Haji & Umroh"}
          </p>
          {results.length === 0 ? (
            <p className="text-xs text-[#52635c]">
              Daerah tidak ditemukan. Coba ketik nama kota besar terdekat.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {results.map((city) => (
                <button
                  key={`${city.id}-${city.lat}`}
                  type="button"
                  onClick={() => setSelected(city)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    selected.name === city.name &&
                    Math.abs(selected.lat - city.lat) < 0.05
                      ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                      : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5] hover:border-[#0b4f3a]/50"
                  }`}
                >
                  {city.name}
                  {city.countryCode ? ` (${city.countryCode})` : ""}
                </button>
              ))}
            </div>
          )}
        </div>
      </form>

      {/* Selected City Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 haramain-pattern rounded-3xl p-6 text-white border border-[#d4af57]/30 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">{selected.name}</h2>
              <p className="text-xs text-emerald-100/85">{selected.subtitle}</p>
              <p className="text-xs text-[#e5c774] font-semibold mt-1">
                {hijri} • {getMethodLabel(selected.method)}
              </p>
            </div>

            <button
              type="button"
              onClick={toggleFavorite}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                isFavorite
                  ? "bg-[#e5c774] text-[#17231e]"
                  : "bg-white/15 text-white hover:bg-white/25"
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              <span>{isFavorite ? "Difavoritkan" : "Simpan"}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
            <div>
              <span className="text-xs text-emerald-100/80 block">
                Jam Lokal ({selected.timeZone})
              </span>
              <span className="text-3xl font-mono font-bold">{localClock}</span>
            </div>

            {schedule.nextPrayer ? (
              <div className="bg-white/10 rounded-2xl px-4 py-3 border border-white/20">
                <span className="text-[11px] uppercase text-[#e5c774] font-bold block">
                  Sholat Berikutnya: {schedule.nextPrayer.label}
                </span>
                <span className="text-lg font-mono font-bold">
                  {schedule.nextPrayer.formattedTime} •{" "}
                  {formatCountdown(schedule.msUntilNext)}
                </span>
              </div>
            ) : null}
          </div>

          {/* Today's 6 times */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2">
            {schedule.items.map((item) => (
              <div
                key={item.key}
                className={`rounded-xl p-2.5 text-center border ${
                  schedule.nextPrayer?.key === item.key
                    ? "bg-[#e5c774] text-[#17231e] border-[#e5c774]"
                    : "bg-white/10 text-white border-white/15"
                }`}
              >
                <span className="text-[11px] font-semibold block">
                  {item.label.split(" ")[0]}
                </span>
                <span className="text-sm font-mono font-bold mt-0.5 block">
                  {item.formattedTime}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Weather & Qibla Box */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
            <h3 className="font-bold text-sm text-[#17231e] flex items-center gap-2">
              <ThermometerSun className="w-4 h-4 text-[#c89b3c]" />
              Cuaca Live di {selected.name}
            </h3>
            {weather ? (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-extrabold text-[#17231e]">
                      {weather.temp}°C
                    </p>
                    <p className="text-xs text-[#52635c]">
                      {weather.condition} • Terasa {weather.feelsLike}°C
                    </p>
                  </div>
                  <div className="text-xs text-[#52635c] space-y-1 text-right">
                    <p className="inline-flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5 text-sky-600" />{" "}
                      Kelembapan {weather.humidity}%
                    </p>
                    <p className="inline-flex items-center gap-1 block">
                      <Wind className="w-3.5 h-3.5 text-emerald-700" /> Angin{" "}
                      {weather.windSpeed} km/j
                    </p>
                  </div>
                </div>
                <div
                  className={`rounded-xl p-3 text-xs font-medium border ${
                    weather.advisory.level === "extreme"
                      ? "bg-red-50 border-red-200 text-red-900"
                      : weather.advisory.level === "caution"
                        ? "bg-amber-50 border-amber-200 text-amber-950"
                        : "bg-emerald-50 border-emerald-200 text-emerald-950"
                  }`}
                >
                  <p className="font-bold">{weather.advisory.label}</p>
                  <p className="mt-0.5">{weather.advisory.tip}</p>
                </div>
              </>
            ) : (
              <p className="text-xs text-[#52635c]">Memuat data cuaca...</p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 flex items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <h3 className="font-bold text-sm text-[#17231e] flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#0b4f3a]" />
                Arah Kiblat dari {selected.name}
              </h3>
              <div className="text-sm space-y-1">
                <p>
                  <span className="text-[#52635c]">Sudut: </span>
                  <strong className="font-mono text-[#0b4f3a]">
                    {qibla.bearing}° ({qibla.cardinal})
                  </strong>
                </p>
                <p>
                  <span className="text-[#52635c]">Jarak ke Ka&apos;bah: </span>
                  <strong>{qibla.distanceKm.toLocaleString("id-ID")} km</strong>
                </p>
              </div>
            </div>

            {/* Mini Visual Qibla Dial for Selected City */}
            <div className="w-20 h-20 rounded-full border-2 border-[#0b4f3a]/30 bg-[#faf8f3] relative flex items-center justify-center shrink-0">
              <span className="absolute top-1 text-[9px] font-extrabold text-red-600">
                U
              </span>
              <div
                className="absolute inset-0 flex items-start justify-center"
                style={{ transform: `rotate(${qibla.bearing}deg)` }}
              >
                <div className="flex flex-col items-center mt-2.5">
                  <div className="w-3.5 h-3.5 rounded-xs bg-[#17231e] border border-[#e5c774]" />
                  <div className="w-0.5 h-5 bg-[#0b4f3a]" />
                </div>
              </div>
              <div className="w-2 h-2 rounded-full bg-[#c89b3c]" />
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Prayer Table */}
      <div className="bg-white rounded-3xl border border-[#e5e0d5] p-5 space-y-3 overflow-x-auto">
        <h3 className="font-bold text-base text-[#17231e] flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#0b4f3a]" />
          Jadwal Sholat 7 Hari ke Depan — {selected.name}
        </h3>

        <table className="w-full text-xs sm:text-sm text-left border-collapse min-w-[540px]">
          <thead>
            <tr className="border-b border-[#e5e0d5] text-[#52635c]">
              <th className="py-2.5 pr-3 font-bold">Tanggal</th>
              <th className="py-2.5 px-2 font-bold">Subuh</th>
              <th className="py-2.5 px-2 font-bold">Syuruq</th>
              <th className="py-2.5 px-2 font-bold">Dzuhur</th>
              <th className="py-2.5 px-2 font-bold">Ashar</th>
              <th className="py-2.5 px-2 font-bold">Maghrib</th>
              <th className="py-2.5 pl-2 font-bold">Isya</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ece3]">
            {weekSchedule.map((day, idx) => (
              <tr
                key={day.dateLabel}
                className={idx === 0 ? "bg-emerald-50/70 font-semibold" : ""}
              >
                <td className="py-2.5 pr-3">
                  <span className="block text-[#17231e]">{day.dateLabel}</span>
                  <span className="text-[11px] text-[#8a6518]">
                    {day.hijriLabel}
                  </span>
                </td>
                {day.items.map((item) => (
                  <td
                    key={item.key}
                    className="py-2.5 px-2 font-mono text-[#0b4f3a]"
                  >
                    {item.formattedTime}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
