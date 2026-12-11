import crypto from "crypto";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "manasik_muthawwif_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function getAdminPin(): string {
  return (process.env.ADMIN_PIN || "1447").trim();
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    `manasik-kit-secret-${getAdminPin()}-haramain`
  );
}

function signPayload(payload: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
}

export function createSessionToken(): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = `muthawwif:v1:${exp}`;
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const lastDot = token.lastIndexOf(".");
  if (lastDot <= 0) return false;
  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);

  const parts = payload.split(":");
  if (parts.length !== 3 || parts[0] !== "muthawwif" || parts[1] !== "v1") {
    return false;
  }
  const exp = Number(parts[2]);
  if (!Number.isFinite(exp) || Date.now() > exp) {
    return false;
  }

  const expectedSig = signPayload(payload);
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function isMuthawwifAuthorized(
  request: NextRequest,
  fallbackPin?: string | null
): boolean {
  const cookieToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (verifySessionToken(cookieToken)) {
    return true;
  }
  const pin = (fallbackPin || "").trim();
  return Boolean(pin && pin === getAdminPin());
}
