import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  isMuthawwifAuthorized,
  verifyAdminPin,
} from "@/lib/admin-auth";

const MAX_FAILED_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_SEC = 600; // 10 minutes
const RATE_LIMIT_WINDOW_MS = RATE_LIMIT_WINDOW_SEC * 1000;

declare global {
  // eslint-disable-next-line no-var
  var __manasikAuthRateLimit:
    | Map<string, { count: number; resetAt: number }>
    | undefined;
}

function getMemoryRateLimit(): Map<string, { count: number; resetAt: number }> {
  if (!globalThis.__manasikAuthRateLimit) {
    globalThis.__manasikAuthRateLimit = new Map();
  }
  return globalThis.__manasikAuthRateLimit;
}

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

async function redisCmd<T = unknown>(args: (string | number)[]): Promise<T | null> {
  const cfg = getRedisConfig();
  if (!cfg) return null;
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { result: T };
  return data.result;
}

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

async function isRateLimited(ip: string): Promise<boolean> {
  const key = `manasik_kit:auth_rl:${ip}`;
  const cfg = getRedisConfig();
  if (cfg) {
    try {
      const raw = await redisCmd<string | number | null>(["GET", key]);
      return Number(raw || 0) >= MAX_FAILED_ATTEMPTS;
    } catch {
      // fall through to memory check
    }
  }
  const map = getMemoryRateLimit();
  const entry = map.get(key);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    map.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

async function recordFailedAttempt(ip: string): Promise<void> {
  const key = `manasik_kit:auth_rl:${ip}`;
  const cfg = getRedisConfig();
  if (cfg) {
    try {
      const count = await redisCmd<number>(["INCR", key]);
      if (count === 1) {
        await redisCmd(["EXPIRE", key, RATE_LIMIT_WINDOW_SEC]);
      }
      return;
    } catch {
      // fall through to memory store
    }
  }
  const map = getMemoryRateLimit();
  const now = Date.now();
  const entry = map.get(key);
  if (!entry || now > entry.resetAt) {
    map.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    map.set(key, { count: entry.count + 1, resetAt: entry.resetAt });
  }
}

async function clearFailedAttempts(ip: string): Promise<void> {
  const key = `manasik_kit:auth_rl:${ip}`;
  const cfg = getRedisConfig();
  if (cfg) {
    try {
      await redisCmd(["DEL", key]);
    } catch {
      // ignore
    }
  }
  getMemoryRateLimit().delete(key);
}

export async function GET(request: NextRequest) {
  const authenticated = isMuthawwifAuthorized(request);
  return NextResponse.json({
    authenticated,
    isDefaultPin: !process.env.ADMIN_PIN,
  });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);

  if (await isRateLimited(ip)) {
    metric("admin.auth_attempt", 1, { outcome: "rate_limited" });
    return NextResponse.json(
      {
        authenticated: false,
        error:
          "Terlalu banyak percobaan login gagal. Silakan tunggu 10 menit sebelum mencoba lagi.",
      },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as { pin?: string };
    const provided = (body.pin || "").trim();
    const isDefaultPin = !process.env.ADMIN_PIN;

    if (!verifyAdminPin(provided)) {
      await recordFailedAttempt(ip);
      metric("admin.auth_attempt", 1, { outcome: "rejected" });
      return NextResponse.json(
        { authenticated: false, error: "PIN Muthawwif salah. Silakan coba lagi." },
        { status: 401 }
      );
    }

    await clearFailedAttempts(ip);
    const token = createSessionToken();
    metric("admin.auth_attempt", 1, { outcome: "success" });

    const res = NextResponse.json({
      authenticated: true,
      isDefaultPin,
    });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    return res;
  } catch {
    metric("admin.auth_attempt", 1, { outcome: "error" });
    return NextResponse.json(
      { authenticated: false, error: "Permintaan login tidak valid." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true, authenticated: false });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
