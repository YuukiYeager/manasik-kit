export interface GroupAnnouncement {
  id: string;
  groupCode: string;
  title: string;
  message: string;
  scheduleTime?: string;
  priority: "normal" | "penting";
  createdAt: string;
  isDemo?: boolean;
}

const ANNOUNCEMENTS_KEY = "manasik_kit:announcements:v1";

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

function createSeedAnnouncements(): GroupAnnouncement[] {
  const now = Date.now();
  return [
    {
      id: "ann-demo-1",
      groupCode: "KLOTER-12",
      title: "Kumpul Umroh Sunnah Miqat Tan'im",
      message:
        "Jamaah berkumpul di lobi hotel sudah mandi sunnah & memakai kain ihram. Bus rombongan bernomor #04 menunggu di depan pintu keluar lobi.",
      scheduleTime: "Besok, 07:00 WAS",
      priority: "penting",
      createdAt: new Date(now - 25 * 60 * 1000).toISOString(),
      isDemo: true,
    },
    {
      id: "ann-demo-2",
      groupCode: "KLOTER-12",
      title: "Pengingat Minum & Kartu Identitas",
      message:
        "Suhu siang cukup terik. Mohon selalu membawa botol air minum, payung lipat, dan aktifkan GPS di menu Lacak jika terpisah dari rombongan.",
      scheduleTime: "Info Harian",
      priority: "normal",
      createdAt: new Date(now - 90 * 60 * 1000).toISOString(),
      isDemo: true,
    },
  ];
}

declare global {
  // eslint-disable-next-line no-var
  var __manasikAnnouncements: GroupAnnouncement[] | undefined;
}

function getMemoryAnnouncements(): GroupAnnouncement[] {
  if (!globalThis.__manasikAnnouncements) {
    globalThis.__manasikAnnouncements = createSeedAnnouncements();
  }
  return globalThis.__manasikAnnouncements;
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
  if (!response.ok) throw new Error(`Redis error ${response.status}`);
  const data = (await response.json()) as { result: T };
  return data.result;
}

export async function listAnnouncements(groupCode?: string): Promise<GroupAnnouncement[]> {
  const cfg = getRedisConfig();
  let items: GroupAnnouncement[] = [];

  if (cfg) {
    const raw = await redisCommand<string | null>(["GET", ANNOUNCEMENTS_KEY]);
    if (raw) {
      try {
        items = JSON.parse(raw) as GroupAnnouncement[];
      } catch {
        items = createSeedAnnouncements();
      }
    } else {
      items = createSeedAnnouncements();
      await redisCommand(["SET", ANNOUNCEMENTS_KEY, JSON.stringify(items)]);
    }
  } else {
    items = [...getMemoryAnnouncements()];
  }

  const norm = groupCode?.trim().toUpperCase();
  if (norm && norm !== "ALL") {
    items = items.filter(
      (i) => i.groupCode.toUpperCase() === norm || i.groupCode === "ALL"
    );
  }

  return items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function addAnnouncement(
  item: GroupAnnouncement
): Promise<GroupAnnouncement[]> {
  const current = await listAnnouncements("ALL");
  const next = [item, ...current].slice(0, 20);
  const cfg = getRedisConfig();
  if (cfg) {
    await redisCommand(["SET", ANNOUNCEMENTS_KEY, JSON.stringify(next)]);
  } else {
    globalThis.__manasikAnnouncements = next;
  }
  return next;
}

export async function removeAnnouncement(id: string): Promise<GroupAnnouncement[]> {
  const current = await listAnnouncements("ALL");
  const next = current.filter((i) => i.id !== id);
  const cfg = getRedisConfig();
  if (cfg) {
    await redisCommand(["SET", ANNOUNCEMENTS_KEY, JSON.stringify(next)]);
  } else {
    globalThis.__manasikAnnouncements = next;
  }
  return next;
}
