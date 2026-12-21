import type {
  FamilyWatchMember,
  MeetingPoint,
  PilgrimLocation,
  StoredPilgrimLocation,
} from "@/types/tracking";

const PILGRIMS_KEY = "manasik_kit:pilgrims:v1";
const MEETING_KEY = "manasik_kit:meeting:v1";
const DEMO_SEEDED_KEY = "manasik_kit:demo_seeded";

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  if (url && token) {
    return { url: url.replace(/\/$/, ""), token };
  }
  return null;
}

export function getStorageMode(): "redis" | "memory" {
  return getRedisConfig() ? "redis" : "memory";
}

function createInitialDemoPilgrims(): StoredPilgrimLocation[] {
  const now = Date.now();
  return [
    {
      id: "demo-hj-siti",
      name: "Hj. Siti Aminah",
      groupCode: "KLOTER-12",
      kloter: "SOC-12 / Kamar 804",
      phone: "6281234567801",
      hotel: "Pullman Zamzam Makkah",
      lat: 21.42348,
      lng: 39.82765,
      locationSource: "gps",
      accuracy: 8,
      altitude: 304.5,
      altitudeAccuracy: 6,
      building: "Area Sa'i (Shafa - Marwah)",
      zoneDetected: "Area Masa'a (Bukit Shafa & Marwah)",
      floor: "Lantai 2",
      floorSource: "manual",
      estimatedFloorFromAltitude: "Estimasi Lantai 2 • 305m mdpl",
      gateOrLandmark: "Pintu Marwah (22) - Dekat Eskalator",
      note: "Terpisah dari rombongan setelah putaran ke-7 Sa'i, duduk dekat tiang AC pintu Marwah.",
      photoDataUrl: null,
      batteryLevel: 34,
      status: "sos",
      sosTriggeredAt: new Date(now - 3 * 60 * 1000).toISOString(),
      trail: [
        { lat: 21.42255, lng: 39.8266, at: new Date(now - 12 * 60 * 1000).toISOString() },
        { lat: 21.42285, lng: 39.82715, at: new Date(now - 8 * 60 * 1000).toISOString() },
        { lat: 21.42318, lng: 39.82745, at: new Date(now - 5 * 60 * 1000).toISOString() },
        { lat: 21.42348, lng: 39.82765, at: new Date(now - 90 * 1000).toISOString() },
      ],
      updatedAt: new Date(now - 90 * 1000).toISOString(),
      familyCode: "SITI24",
      isDemo: true,
    },
    {
      id: "demo-h-ahmad",
      name: "H. Ahmad Fauzi",
      groupCode: "KLOTER-12",
      kloter: "SOC-12 / Kamar 805",
      phone: "6281234567802",
      hotel: "Pullman Zamzam Makkah",
      lat: 21.42228,
      lng: 39.82595,
      locationSource: "gps",
      accuracy: 11,
      altitude: 295.4,
      altitudeAccuracy: 8,
      building: "Masjidil Haram",
      zoneDetected: "Masjidil Haram (Area Ka'bah & Mataf)",
      floor: "Lantai Dasar / Mataf / Halaman",
      floorSource: "manual",
      estimatedFloorFromAltitude: "Estimasi Lantai Dasar • 295m mdpl",
      gateOrLandmark: "Pintu King Fahd (79)",
      note: "Selesai Tawaf, menuju titik kumpul.",
      photoDataUrl: null,
      batteryLevel: 78,
      status: "normal",
      sosTriggeredAt: null,
      updatedAt: new Date(now - 45 * 1000).toISOString(),
      familyCode: "AHMD79",
      isDemo: true,
    },
    {
      id: "demo-bu-rahmawati",
      name: "Rahmawati Dewi",
      groupCode: "KLOTER-12",
      kloter: "SOC-12 / Kamar 812",
      phone: "6281234567803",
      hotel: "Pullman Zamzam Makkah",
      lat: 21.41905,
      lng: 39.82562,
      locationSource: "gps",
      accuracy: 15,
      altitude: 328,
      altitudeAccuracy: 10,
      building: "Menara Zamzam / Abraj Al Bait",
      zoneDetected: "Menara Zamzam / Abraj Al Bait",
      floor: "Lantai Hotel 4–10",
      floorSource: "manual",
      estimatedFloorFromAltitude: "Estimasi Lantai 8 (Gedung Tinggi) • 328m mdpl",
      gateOrLandmark: "Kamar 812 / Lift Tower B",
      note: "Sedang istirahat di kamar hotel.",
      photoDataUrl: null,
      batteryLevel: 91,
      status: "normal",
      sosTriggeredAt: null,
      updatedAt: new Date(now - 4 * 60 * 1000).toISOString(),
      familyCode: "RHMA12",
      isDemo: true,
    },
    {
      id: "demo-pak-budi",
      name: "Budi Santoso",
      groupCode: "KLOTER-12",
      kloter: "SOC-12 / Kamar 809",
      phone: "6281234567804",
      hotel: "Pullman Zamzam Makkah",
      lat: 21.42275,
      lng: 39.82495,
      locationSource: "gps",
      accuracy: 9,
      altitude: 313,
      altitudeAccuracy: 7,
      building: "Masjidil Haram",
      zoneDetected: "Masjidil Haram (Area Ka'bah & Mataf)",
      floor: "Roof / Atap (Sath)",
      floorSource: "altitude",
      estimatedFloorFromAltitude: "Estimasi Atap / Roof (Lt. 4) • 313m mdpl",
      gateOrLandmark: "Tangga Eskalator Pintu Umrah (62)",
      note: "Sholat Ashar di lantai atap (Sath).",
      photoDataUrl: null,
      batteryLevel: 62,
      status: "normal",
      sosTriggeredAt: null,
      updatedAt: new Date(now - 2 * 60 * 1000).toISOString(),
      familyCode: "BUDI62",
      isDemo: true,
    },
  ];
}

function createInitialMeetingPoint(): MeetingPoint {
  return {
    groupCode: "KLOTER-12",
    title: "Titik Kumpul Utama Rombongan",
    description:
      "Berkumpul di pelataran luar Pintu King Fahd (79) dekat menara jam. Tunggu Muthawwif mengenakan rompi hijau.",
    building: "Masjidil Haram",
    floor: "Lantai Dasar / Mataf / Halaman",
    gateOrLandmark: "Pelataran Luar Pintu King Fahd (79)",
    lat: 21.42162,
    lng: 39.82468,
    updatedAt: new Date().toISOString(),
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __manasikPilgrims: Map<string, StoredPilgrimLocation> | undefined;
  // eslint-disable-next-line no-var
  var __manasikMeetingPoint: MeetingPoint | null | undefined;
}

function getMemoryPilgrims(): Map<string, StoredPilgrimLocation> {
  if (!globalThis.__manasikPilgrims) {
    globalThis.__manasikPilgrims = new Map<string, StoredPilgrimLocation>();
  }
  return globalThis.__manasikPilgrims;
}

function getMemoryMeetingPoint(): MeetingPoint | null {
  if (globalThis.__manasikMeetingPoint === undefined) {
    globalThis.__manasikMeetingPoint = createInitialMeetingPoint();
  }
  return globalThis.__manasikMeetingPoint;
}

async function redisCommand<T = unknown>(args: (string | number)[]): Promise<T | null> {
  const cfg = getRedisConfig();
  if (!cfg) return null;
  const response = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Redis REST error: ${response.status}`);
  }
  const data = (await response.json()) as { result: T };
  return data.result;
}

export function stripPilgrimSecrets(p: StoredPilgrimLocation): PilgrimLocation {
  const { pilgrimSecretHash, ...publicFields } = p;
  void pilgrimSecretHash;
  return publicFields;
}

export function toFamilyWatchMember(p: StoredPilgrimLocation): FamilyWatchMember {
  return {
    id: p.id,
    name: p.name,
    groupCode: p.groupCode,
    status: p.status,
    building: p.building,
    zoneDetected: p.zoneDetected,
    floor: p.floor,
    gateOrLandmark: p.gateOrLandmark,
    lat: p.lat,
    lng: p.lng,
    updatedAt: p.updatedAt,
    locationSource: p.locationSource,
    familyCode: p.familyCode,
  };
}

export async function getPilgrimById(id: string): Promise<StoredPilgrimLocation | null> {
  const cfg = getRedisConfig();
  if (cfg) {
    const raw = await redisCommand<string | null>(["HGET", PILGRIMS_KEY, id]);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as StoredPilgrimLocation;
    } catch {
      return null;
    }
  }
  return getMemoryPilgrims().get(id) ?? null;
}

export async function listPilgrims(groupCode?: string): Promise<StoredPilgrimLocation[]> {
  const cfg = getRedisConfig();
  let pilgrims: StoredPilgrimLocation[] = [];

  if (cfg) {
    const rawMap = await redisCommand<Record<string, string> | null>([
      "HGETALL",
      PILGRIMS_KEY,
    ]);
    if (rawMap && typeof rawMap === "object" && !Array.isArray(rawMap)) {
      pilgrims = Object.values(rawMap)
        .map((v) => {
          try {
            return JSON.parse(v) as StoredPilgrimLocation;
          } catch {
            return null;
          }
        })
        .filter((x): x is StoredPilgrimLocation => x !== null);
    } else if (Array.isArray(rawMap)) {
      for (let i = 1; i < rawMap.length; i += 2) {
        try {
          pilgrims.push(JSON.parse(String(rawMap[i])) as StoredPilgrimLocation);
        } catch {
          // ignore invalid JSON
        }
      }
    }
  } else {
    pilgrims = Array.from(getMemoryPilgrims().values());
  }

  const normalizedGroup = groupCode?.trim().toUpperCase();
  if (normalizedGroup && normalizedGroup !== "ALL") {
    pilgrims = pilgrims.filter(
      (p) => p.groupCode.trim().toUpperCase() === normalizedGroup
    );
  }

  // Sort: SOS first, then assistance (wheelchair/fatigue), then most recently updated
  const rank = (s: PilgrimLocation["status"]) =>
    s === "sos" ? 0 : s === "assistance" ? 1 : 2;
  return pilgrims.sort((a, b) => {
    const diff = rank(a.status) - rank(b.status);
    if (diff !== 0) return diff;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export async function seedDemoPilgrims(): Promise<StoredPilgrimLocation[]> {
  const seeds = createInitialDemoPilgrims();
  const cfg = getRedisConfig();
  if (cfg) {
    for (const seed of seeds) {
      await redisCommand(["HSET", PILGRIMS_KEY, seed.id, JSON.stringify(seed)]);
    }
    await redisCommand(["SET", DEMO_SEEDED_KEY, "1"]);
  } else {
    const map = getMemoryPilgrims();
    for (const seed of seeds) {
      map.set(seed.id, seed);
    }
  }
  return seeds;
}

export async function upsertPilgrim(
  pilgrim: StoredPilgrimLocation
): Promise<StoredPilgrimLocation> {
  const cfg = getRedisConfig();
  if (cfg) {
    await redisCommand([
      "HSET",
      PILGRIMS_KEY,
      pilgrim.id,
      JSON.stringify(pilgrim),
    ]);
  } else {
    getMemoryPilgrims().set(pilgrim.id, pilgrim);
  }
  return pilgrim;
}

export async function updatePilgrimStatus(
  id: string,
  status: PilgrimLocation["status"],
  note?: string
): Promise<StoredPilgrimLocation | null> {
  const target = await getPilgrimById(id);
  if (!target) return null;

  const nowIso = new Date().toISOString();
  const sosTriggeredAt =
    status === "sos"
      ? target.status === "sos" && target.sosTriggeredAt
        ? target.sosTriggeredAt
        : nowIso
      : null;

  const updated: StoredPilgrimLocation = {
    ...target,
    status,
    note: note !== undefined ? note : target.note,
    sosTriggeredAt,
    updatedAt: nowIso,
  };
  await upsertPilgrim(updated);
  return updated;
}

export async function deletePilgrim(id: string): Promise<boolean> {
  const cfg = getRedisConfig();
  if (cfg) {
    await redisCommand(["HDEL", PILGRIMS_KEY, id]);
    return true;
  }
  return getMemoryPilgrims().delete(id);
}

export async function getMeetingPoint(): Promise<MeetingPoint | null> {
  const cfg = getRedisConfig();
  if (cfg) {
    const raw = await redisCommand<string | null>(["GET", MEETING_KEY]);
    if (raw) {
      try {
        return JSON.parse(raw) as MeetingPoint;
      } catch {
        return createInitialMeetingPoint();
      }
    }
    const seed = createInitialMeetingPoint();
    await redisCommand(["SET", MEETING_KEY, JSON.stringify(seed)]);
    return seed;
  }
  return getMemoryMeetingPoint();
}

export async function setMeetingPoint(point: MeetingPoint): Promise<MeetingPoint> {
  const cfg = getRedisConfig();
  if (cfg) {
    await redisCommand(["SET", MEETING_KEY, JSON.stringify(point)]);
  } else {
    globalThis.__manasikMeetingPoint = point;
  }
  return point;
}
