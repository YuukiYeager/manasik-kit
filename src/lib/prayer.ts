import {
  CalculationMethod,
  Coordinates,
  PrayerTimes,
  Qibla,
} from "adhan";
import { haversineDistanceMeters } from "@/lib/geo";

export interface PresetCity {
  id: string;
  name: string;
  subtitle: string;
  lat: number;
  lng: number;
  timeZone: string;
  method: "UmmAlQura" | "Singapore";
}

export const PRESET_CITIES: PresetCity[] = [
  {
    id: "makkah",
    name: "Makkah Al-Mukarramah",
    subtitle: "Masjidil Haram • Arab Saudi",
    lat: 21.4225,
    lng: 39.8262,
    timeZone: "Asia/Riyadh",
    method: "UmmAlQura",
  },
  {
    id: "madinah",
    name: "Madinah Al-Munawwarah",
    subtitle: "Masjid Nabawi • Arab Saudi",
    lat: 24.4672,
    lng: 39.6112,
    timeZone: "Asia/Riyadh",
    method: "UmmAlQura",
  },
  {
    id: "jeddah",
    name: "Jeddah",
    subtitle: "Bandara King Abdulaziz • Arab Saudi",
    lat: 21.4858,
    lng: 39.1925,
    timeZone: "Asia/Riyadh",
    method: "UmmAlQura",
  },
  {
    id: "jakarta",
    name: "Jakarta",
    subtitle: "WIB • Indonesia",
    lat: -6.2088,
    lng: 106.8456,
    timeZone: "Asia/Jakarta",
    method: "Singapore",
  },
];

export type PrayerKey = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export interface PrayerScheduleItem {
  key: PrayerKey;
  label: string;
  arabicLabel: string;
  time: Date;
  formattedTime: string;
  isReminderEligible: boolean;
}

export function computePrayerSchedule(
  lat: number,
  lng: number,
  date: Date,
  timeZone: string,
  method: "UmmAlQura" | "Singapore" = "UmmAlQura"
): {
  items: PrayerScheduleItem[];
  nextPrayer: PrayerScheduleItem | null;
  currentPrayerKey: PrayerKey | null;
  msUntilNext: number;
} {
  const coordinates = new Coordinates(lat, lng);
  const params =
    method === "Singapore"
      ? CalculationMethod.Singapore()
      : CalculationMethod.UmmAlQura();

  const pt = new PrayerTimes(coordinates, date, params);

  const fmt = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  });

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

  // If past Isha, calculate tomorrow's Fajr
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

export function computeQiblaInfo(lat: number, lng: number): {
  bearing: number;
  cardinal: string;
  distanceKm: number;
} {
  const coordinates = new Coordinates(lat, lng);
  const bearing = Qibla(coordinates);
  const distanceMeters = haversineDistanceMeters(lat, lng, 21.4225, 39.8262);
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
