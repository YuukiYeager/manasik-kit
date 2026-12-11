import {
  CalculationMethod,
  Coordinates,
  PrayerTimes,
  Qibla,
} from "adhan";
import { haversineDistanceMeters } from "@/lib/geo";

export type PrayerMethodId = "UmmAlQura" | "Singapore" | "MuslimWorldLeague";

export interface DetectedLocation {
  id: string;
  name: string;
  subtitle: string;
  countryCode?: string;
  lat: number;
  lng: number;
  timeZone: string;
  method: PrayerMethodId;
  source?: "gps" | "ip" | "preset" | "search" | "default";
}

export interface PresetCity {
  id: string;
  name: string;
  subtitle: string;
  countryCode: string;
  lat: number;
  lng: number;
  timeZone: string;
  method: PrayerMethodId;
}

export const PRESET_CITIES: PresetCity[] = [
  {
    id: "makkah",
    name: "Makkah Al-Mukarramah",
    subtitle: "Masjidil Haram • Arab Saudi",
    countryCode: "SA",
    lat: 21.4225,
    lng: 39.8262,
    timeZone: "Asia/Riyadh",
    method: "UmmAlQura",
  },
  {
    id: "madinah",
    name: "Madinah Al-Munawwarah",
    subtitle: "Masjid Nabawi • Arab Saudi",
    countryCode: "SA",
    lat: 24.4672,
    lng: 39.6112,
    timeZone: "Asia/Riyadh",
    method: "UmmAlQura",
  },
  {
    id: "jeddah",
    name: "Jeddah",
    subtitle: "Bandara King Abdulaziz • Arab Saudi",
    countryCode: "SA",
    lat: 21.4858,
    lng: 39.1925,
    timeZone: "Asia/Riyadh",
    method: "UmmAlQura",
  },
  {
    id: "jakarta",
    name: "Jakarta",
    subtitle: "DKI Jakarta • Indonesia (WIB)",
    countryCode: "ID",
    lat: -6.2088,
    lng: 106.8456,
    timeZone: "Asia/Jakarta",
    method: "Singapore",
  },
  {
    id: "surabaya",
    name: "Surabaya",
    subtitle: "Jawa Timur • Indonesia (WIB)",
    countryCode: "ID",
    lat: -7.2575,
    lng: 112.7521,
    timeZone: "Asia/Jakarta",
    method: "Singapore",
  },
  {
    id: "bandung",
    name: "Bandung",
    subtitle: "Jawa Barat • Indonesia (WIB)",
    countryCode: "ID",
    lat: -6.9175,
    lng: 107.6191,
    timeZone: "Asia/Jakarta",
    method: "Singapore",
  },
  {
    id: "yogyakarta",
    name: "Yogyakarta",
    subtitle: "DI Yogyakarta • Indonesia (WIB)",
    countryCode: "ID",
    lat: -7.7956,
    lng: 110.3695,
    timeZone: "Asia/Jakarta",
    method: "Singapore",
  },
  {
    id: "medan",
    name: "Medan",
    subtitle: "Sumatera Utara • Indonesia (WIB)",
    countryCode: "ID",
    lat: 3.5952,
    lng: 98.6722,
    timeZone: "Asia/Jakarta",
    method: "Singapore",
  },
  {
    id: "makassar",
    name: "Makassar",
    subtitle: "Sulawesi Selatan • Indonesia (WITA)",
    countryCode: "ID",
    lat: -5.1477,
    lng: 119.4327,
    timeZone: "Asia/Makassar",
    method: "Singapore",
  },
  {
    id: "riyadh",
    name: "Riyadh",
    subtitle: "Ibu Kota • Arab Saudi",
    countryCode: "SA",
    lat: 24.7136,
    lng: 46.6753,
    timeZone: "Asia/Riyadh",
    method: "UmmAlQura",
  },
  {
    id: "taif",
    name: "Thaif",
    subtitle: "Makkah Province • Arab Saudi",
    countryCode: "SA",
    lat: 21.2703,
    lng: 40.4158,
    timeZone: "Asia/Riyadh",
    method: "UmmAlQura",
  },
];

export function inferPrayerMethod(
  countryCode?: string,
  lat?: number,
  lng?: number
): PrayerMethodId {
  const cc = (countryCode || "").toUpperCase();
  if (cc === "SA" || cc === "AE" || cc === "QA" || cc === "KW" || cc === "BH" || cc === "OM") {
    return "UmmAlQura";
  }
  if (cc === "ID" || cc === "MY" || cc === "SG" || cc === "BN") {
    return "Singapore";
  }
  if (
    typeof lat === "number" &&
    typeof lng === "number" &&
    lat > 15 &&
    lat < 33 &&
    lng > 34 &&
    lng < 56
  ) {
    return "UmmAlQura";
  }
  if (
    typeof lat === "number" &&
    typeof lng === "number" &&
    lat > -12 &&
    lat < 8 &&
    lng > 94 &&
    lng < 142
  ) {
    return "Singapore";
  }
  return "MuslimWorldLeague";
}

export function getMethodLabel(method: PrayerMethodId): string {
  if (method === "UmmAlQura") return "Umm al-Qura (Arab Saudi)";
  if (method === "Singapore") return "Kemenag RI / MABIMS";
  return "Muslim World League";
}

export type PrayerKey = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export interface PrayerScheduleItem {
  key: PrayerKey;
  label: string;
  arabicLabel: string;
  time: Date;
  formattedTime: string;
  isReminderEligible: boolean;
}

function getAdhanParams(method: PrayerMethodId) {
  if (method === "Singapore") return CalculationMethod.Singapore();
  if (method === "MuslimWorldLeague") return CalculationMethod.MuslimWorldLeague();
  return CalculationMethod.UmmAlQura();
}

export function computePrayerSchedule(
  lat: number,
  lng: number,
  date: Date,
  timeZone: string,
  method: PrayerMethodId = "UmmAlQura"
): {
  items: PrayerScheduleItem[];
  nextPrayer: PrayerScheduleItem | null;
  currentPrayerKey: PrayerKey | null;
  msUntilNext: number;
} {
  const coordinates = new Coordinates(lat, lng);
  const params = getAdhanParams(method);
  const pt = new PrayerTimes(coordinates, date, params);

  let fmt: Intl.DateTimeFormat;
  try {
    fmt = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone,
    });
  } catch {
    fmt = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }

  const items: PrayerScheduleItem[] = [
    {
      key: "fajr",
      label: "Subuh",
      arabicLabel: "الفجر",
      time: pt.fajr,
      formattedTime: fmt.format(pt.fajr),
      isReminderEligible: true,
    },
    {
      key: "sunrise",
      label: "Syuruq / Terbit",
      arabicLabel: "الشروق",
      time: pt.sunrise,
      formattedTime: fmt.format(pt.sunrise),
      isReminderEligible: false,
    },
    {
      key: "dhuhr",
      label: "Dzuhur",
      arabicLabel: "الظهر",
      time: pt.dhuhr,
      formattedTime: fmt.format(pt.dhuhr),
      isReminderEligible: true,
    },
    {
      key: "asr",
      label: "Ashar",
      arabicLabel: "العصر",
      time: pt.asr,
      formattedTime: fmt.format(pt.asr),
      isReminderEligible: true,
    },
    {
      key: "maghrib",
      label: "Maghrib",
      arabicLabel: "المغرب",
      time: pt.maghrib,
      formattedTime: fmt.format(pt.maghrib),
      isReminderEligible: true,
    },
    {
      key: "isha",
      label: "Isya",
      arabicLabel: "العشاء",
      time: pt.isha,
      formattedTime: fmt.format(pt.isha),
      isReminderEligible: true,
    },
  ];

  const nowMs = date.getTime();
  let nextPrayer: PrayerScheduleItem | null =
    items.find((item) => item.isReminderEligible && item.time.getTime() > nowMs) ?? null;

  let currentPrayerKey: PrayerKey | null = null;
  for (const item of items) {
    if (item.time.getTime() <= nowMs) {
      currentPrayerKey = item.key;
    }
  }

  if (!nextPrayer) {
    const tomorrow = new Date(date.getTime() + 24 * 60 * 60 * 1000);
    const tomorrowPt = new PrayerTimes(coordinates, tomorrow, params);
    nextPrayer = {
      key: "fajr",
      label: "Subuh (Besok)",
      arabicLabel: "الفجر",
      time: tomorrowPt.fajr,
      formattedTime: fmt.format(tomorrowPt.fajr),
      isReminderEligible: true,
    };
  }

  return {
    items,
    nextPrayer,
    currentPrayerKey,
    msUntilNext: Math.max(0, nextPrayer.time.getTime() - nowMs),
  };
}

export function computeMultiDaySchedule(
  lat: number,
  lng: number,
  timeZone: string,
  method: PrayerMethodId,
  days = 7
) {
  const results = [];
  const base = new Date();
  const dateFmt = new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone,
  });

  for (let i = 0; i < days; i++) {
    const d = new Date(base.getTime() + i * 24 * 60 * 60 * 1000);
    const sched = computePrayerSchedule(lat, lng, d, timeZone, method);
    results.push({
      dateLabel: i === 0 ? `Hari Ini (${dateFmt.format(d)})` : dateFmt.format(d),
      hijriLabel: formatHijriDate(d, timeZone),
      items: sched.items,
    });
  }
  return results;
}

export function computeQiblaInfo(lat: number, lng: number): {
  bearing: number;
  cardinal: string;
  distanceKm: number;
} {
  const safeLat = Number.isFinite(lat) ? lat : 21.4225;
  const safeLng = Number.isFinite(lng) ? lng : 39.8262;
  const coordinates = new Coordinates(safeLat, safeLng);
  const rawBearing = Qibla(coordinates);
  const bearing = Number.isFinite(rawBearing)
    ? ((rawBearing % 360) + 360) % 360
    : 0;
  const distanceMeters = haversineDistanceMeters(
    safeLat,
    safeLng,
    21.4225,
    39.8262
  );
  const directions = [
    "Utara",
    "Timur Laut",
    "Timur",
    "Tenggara",
    "Selatan",
    "Barat Daya",
    "Barat",
    "Barat Laut",
  ];
  const idx = Math.round(bearing / 45) % 8;
  return {
    bearing: Math.round(bearing * 10) / 10,
    cardinal: directions[idx],
    distanceKm: Math.round((distanceMeters / 1000) * 10) / 10,
  };
}

export function formatHijriDate(date: Date, timeZone = "Asia/Riyadh"): string {
  try {
    return new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone,
    }).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat("id-ID-u-ca-islamic", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone,
      }).format(date);
    } catch {
      return "";
    }
  }
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}
