export interface KnownZone {
  id: string;
  name: string;
  city: "Makkah" | "Madinah" | "Jeddah";
  lat: number;
  lng: number;
  radiusMeters: number;
  groundElevationMeters: number;
  floorHeightMeters: number;
  suggestedGates: string[];
}

export const HARAMAIN_ZONES: KnownZone[] = [
  {
    id: "masjidil-haram",
    name: "Masjidil Haram (Area Ka'bah & Mataf)",
    city: "Makkah",
    lat: 21.4225,
    lng: 39.8262,
    radiusMeters: 350,
    groundElevationMeters: 295,
    floorHeightMeters: 4.5,
    suggestedGates: [
      "Pintu King Fahd (79)",
      "Pintu Malik Abdul Aziz (1)",
      "Pintu Umrah (62)",
      "Pintu Al-Fath (45)",
      "Pintu Al-Salam (19)",
      "Area Mataf / Ka'bah",
    ],
  },
  {
    id: "masaa-sai",
    name: "Area Masa'a (Bukit Shafa & Marwah)",
    city: "Makkah",
    lat: 21.4235,
    lng: 39.8277,
    radiusMeters: 220,
    groundElevationMeters: 295,
    floorHeightMeters: 4.5,
    suggestedGates: [
      "Pintu Shafa (13)",
      "Pintu Marwah (22)",
      "Pintu Babussalam",
      "Jalur Lampu Hijau",
    ],
  },
  {
    id: "abraj-al-bait",
    name: "Menara Zamzam / Abraj Al Bait",
    city: "Makkah",
    lat: 21.4189,
    lng: 39.8257,
    radiusMeters: 220,
    groundElevationMeters: 298,
    floorHeightMeters: 3.6,
    suggestedGates: [
      "Lobi Utama Zamzam Tower",
      "Food Court Podium",
      "Lift Menara Zamzam",
      "Halaman Depan Clock Tower",
    ],
  },
  {
    id: "masjid-nabawi",
    name: "Masjid Nabawi",
    city: "Madinah",
    lat: 24.4672,
    lng: 39.6112,
    radiusMeters: 450,
    groundElevationMeters: 608,
    floorHeightMeters: 4.5,
    suggestedGates: [
      "Pintu Babussalam (1)",
      "Pintu King Fahd (21)",
      "Pintu Utsman bin Affan (25)",
      "Pintu Al-Baqi (41)",
      "Pintu Wanita (25/29)",
      "Halaman Payung Nabawi",
    ],
  },
  {
    id: "mina",
    name: "Kawasan Tenda Mina",
    city: "Makkah",
    lat: 21.4133,
    lng: 39.8933,
    radiusMeters: 1800,
    groundElevationMeters: 318,
    floorHeightMeters: 4.0,
    suggestedGates: [
      "Jamarat Lantai Dasar",
      "Jamarat Lantai 1",
      "Jamarat Lantai 2",
      "Jamarat Lantai 3",
      "Maktab Tenda Indonesia",
    ],
  },
  {
    id: "arafah",
    name: "Padang Arafah",
    city: "Makkah",
    lat: 21.3549,
    lng: 39.9841,
    radiusMeters: 2500,
    groundElevationMeters: 342,
    floorHeightMeters: 3.5,
    suggestedGates: [
      "Masjid Namirah",
      "Jabal Rahmah",
      "Tenda Maktab Arafah",
    ],
  },
  {
    id: "muzdalifah",
    name: "Muzdalifah",
    city: "Makkah",
    lat: 21.3925,
    lng: 39.9367,
    radiusMeters: 1800,
    groundElevationMeters: 325,
    floorHeightMeters: 3.5,
    suggestedGates: ["Masjid Masy'aril Haram", "Area Mabit Rombongan"],
  },
];

export const BUILDING_OPTIONS = [
  "Masjidil Haram",
  "Area Sa'i (Shafa - Marwah)",
  "Menara Zamzam / Abraj Al Bait",
  "Masjid Nabawi",
  "Jembatan Jamarat (Mina)",
  "Hotel Jamaah",
  "Mall / Pusat Belanja",
  "Bandara / Terminal Bus",
  "Area Luar / Jalan Raya",
];

export const FLOOR_OPTIONS = [
  { value: "Basement (B1 / Bawah Tanah)", short: "Basement (B1)", level: -1 },
  { value: "Lantai Dasar / Mataf / Halaman", short: "Lantai Dasar (GF)", level: 0 },
  { value: "Lantai 1", short: "Lantai 1", level: 1 },
  { value: "Lantai 2", short: "Lantai 2", level: 2 },
  { value: "Lantai 3", short: "Lantai 3", level: 3 },
  { value: "Roof / Atap (Sath)", short: "Atap / Roof", level: 4 },
  { value: "Lantai Hotel 4–10", short: "Hotel Lt. 4–10", level: 6 },
  { value: "Lantai Hotel 11–20+", short: "Hotel Lt. 11+", level: 14 },
];

export const COMMON_GATES = [
  "Pintu King Fahd (79)",
  "Pintu Malik Abdul Aziz (1)",
  "Pintu Umrah (62)",
  "Pintu Marwah (22)",
  "Pintu Shafa (13)",
  "Pintu Babussalam (1 - Nabawi)",
  "Pintu King Fahd (21 - Nabawi)",
  "Lobi Hotel / Resepsionis",
  "Halaman Zamzam Tower",
];

export function haversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters)) return "-";
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}

export function detectZoneAndFloor(
  lat: number,
  lng: number,
  altitude?: number | null
): {
  zoneName: string;
  nearestZone: KnownZone | null;
  distanceToZoneMeters: number;
  estimatedFloor: string | null;
} {
  let nearest: KnownZone | null = null;
  let minDistance = Infinity;

  for (const zone of HARAMAIN_ZONES) {
    const dist = haversineDistanceMeters(lat, lng, zone.lat, zone.lng);
    if (dist < minDistance) {
      minDistance = dist;
      nearest = zone;
    }
  }

  const inZone = nearest && minDistance <= nearest.radiusMeters ? nearest : null;
  const zoneName = inZone
    ? inZone.name
    : nearest && minDistance < 25000
      ? `Dekat ${nearest.name} (${formatDistance(minDistance)})`
      : "Lokasi GPS Saat Ini";

  let estimatedFloor: string | null = null;
  if (typeof altitude === "number" && Number.isFinite(altitude)) {
    const baseElevation = inZone
      ? inZone.groundElevationMeters
      : nearest && minDistance < 25000
        ? nearest.groundElevationMeters
        : 0;
    const floorHeight = inZone ? inZone.floorHeightMeters : 3.8;

    if (baseElevation > 0) {
      const relativeHeight = altitude - baseElevation;
      const estimatedLevel = Math.round(relativeHeight / floorHeight);
      if (estimatedLevel <= -1) {
        estimatedFloor = `Estimasi Basement (B${Math.abs(estimatedLevel)}) • ${Math.round(altitude)}m mdpl`;
      } else if (estimatedLevel === 0) {
        estimatedFloor = `Estimasi Lantai Dasar • ${Math.round(altitude)}m mdpl`;
      } else if (estimatedLevel >= 1 && estimatedLevel <= 3) {
        estimatedFloor = `Estimasi Lantai ${estimatedLevel} • ${Math.round(altitude)}m mdpl`;
      } else if (estimatedLevel === 4) {
        estimatedFloor = `Estimasi Atap / Roof (Lt. 4) • ${Math.round(altitude)}m mdpl`;
      } else {
        estimatedFloor = `Estimasi Lantai ${estimatedLevel} (Gedung Tinggi) • ${Math.round(altitude)}m mdpl`;
      }
    } else {
      estimatedFloor = `Ketinggian GPS ${Math.round(altitude)}m mdpl`;
    }
  }

  return {
    zoneName,
    nearestZone: inZone ?? nearest,
    distanceToZoneMeters: minDistance,
    estimatedFloor,
  };
}
