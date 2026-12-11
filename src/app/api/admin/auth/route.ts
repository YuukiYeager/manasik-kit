import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { pin?: string };
    const provided = (body.pin || "").trim();
    const expected = (process.env.ADMIN_PIN || "1447").trim();
    const isDefaultPin = !process.env.ADMIN_PIN;

    if (!provided || provided !== expected) {
      metric("admin.auth_attempt", 1, { outcome: "rejected" });
      return NextResponse.json(
        { authenticated: false, error: "PIN Admin salah. Silakan coba lagi." },
        { status: 401 }
      );
    }

    metric("admin.auth_attempt", 1, { outcome: "success" });
    return NextResponse.json({
      authenticated: true,
      isDefaultPin,
    });
  } catch {
    metric("admin.auth_attempt", 1, { outcome: "error" });
    return NextResponse.json(
      { authenticated: false, error: "Permintaan login tidak valid." },
      { status: 400 }
    );
  }
}
