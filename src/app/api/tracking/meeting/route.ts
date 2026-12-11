import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { getMeetingPoint, setMeetingPoint } from "@/lib/tracking-store";
import type { MeetingPoint } from "@/types/tracking";

export const dynamic = "force-dynamic";

function getAdminPin(): string {
  return (process.env.ADMIN_PIN || "1447").trim();
}

export async function GET() {
  const meetingPoint = await getMeetingPoint();
  return NextResponse.json({ meetingPoint });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<MeetingPoint> & {
      adminPin?: string;
    };

    if ((body.adminPin || "").trim() !== getAdminPin()) {
      metric("tracking.meeting_point_updated", 1, { outcome: "unauthorized" });
      return NextResponse.json(
        { error: "PIN Admin tidak sesuai." },
        { status: 401 }
      );
    }

    const lat = Number(body.lat);
    const lng = Number(body.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return NextResponse.json(
        { error: "Koordinat titik kumpul tidak valid." },
        { status: 400 }
      );
    }

    const point: MeetingPoint = {
      groupCode: (body.groupCode || "KLOTER-12").trim().toUpperCase(),
      title: (body.title || "Titik Kumpul Rombongan").trim().slice(0, 100),
      description: (body.description || "").trim().slice(0, 300),
      building: (body.building || "Masjidil Haram").trim().slice(0, 80),
      floor: (body.floor || "Lantai Dasar / Mataf / Halaman").trim().slice(0, 80),
      gateOrLandmark: (body.gateOrLandmark || "").trim().slice(0, 120),
      lat,
      lng,
      updatedAt: new Date().toISOString(),
    };

    const saved = await setMeetingPoint(point);
    metric("tracking.meeting_point_updated", 1, { outcome: "success" });
    return NextResponse.json({ ok: true, meetingPoint: saved });
  } catch (error) {
    metric("tracking.meeting_point_updated", 1, { outcome: "error" });
    return NextResponse.json(
      {
        error: "Gagal menyimpan titik kumpul.",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
