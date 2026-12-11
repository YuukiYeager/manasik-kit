import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getAdminPin,
  isMuthawwifAuthorized,
} from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const authenticated = isMuthawwifAuthorized(request);
  return NextResponse.json({
    authenticated,
    isDefaultPin: !process.env.ADMIN_PIN,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { pin?: string };
    const provided = (body.pin || "").trim();
    const expected = getAdminPin();
    const isDefaultPin = !process.env.ADMIN_PIN;

    if (!provided || provided !== expected) {
      metric("admin.auth_attempt", 1, { outcome: "rejected" });
      return NextResponse.json(
        { authenticated: false, error: "PIN Muthawwif salah. Silakan coba lagi." },
        { status: 401 }
      );
    }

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
