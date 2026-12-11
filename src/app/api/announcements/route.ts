import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import {
  addAnnouncement,
  listAnnouncements,
  removeAnnouncement,
} from "@/lib/announcements-store";

export const dynamic = "force-dynamic";

function getAdminPin(): string {
  return (process.env.ADMIN_PIN || "1447").trim();
}

export async function GET(request: NextRequest) {
  const groupCode = request.nextUrl.searchParams.get("groupCode") || undefined;
  try {
    const announcements = await listAnnouncements(groupCode);
    metric("announcements.list", 1, { outcome: "success" });
    return NextResponse.json({ announcements });
  } catch (error) {
    metric("announcements.list", 1, { outcome: "error" });
    return NextResponse.json(
      {
        error: "Gagal memuat pengumuman.",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      adminPin?: string;
      groupCode?: string;
      title?: string;
      message?: string;
      scheduleTime?: string;
      priority?: "normal" | "penting";
    };

    if ((body.adminPin || "").trim() !== getAdminPin()) {
      metric("announcements.create", 1, { outcome: "unauthorized" });
      return NextResponse.json({ error: "PIN Admin tidak valid." }, { status: 401 });
    }

    const title = (body.title || "").trim();
    const message = (body.message || "").trim();
    if (!title || !message) {
      return NextResponse.json(
        { error: "Judul dan isi pengumuman wajib diisi." },
        { status: 400 }
      );
    }

    const announcements = await addAnnouncement({
      id: `ann-${Date.now()}`,
      groupCode: (body.groupCode || "KLOTER-12").trim().toUpperCase(),
      title: title.slice(0, 120),
      message: message.slice(0, 500),
      scheduleTime: body.scheduleTime?.trim().slice(0, 60) || undefined,
      priority: body.priority === "penting" ? "penting" : "normal",
      createdAt: new Date().toISOString(),
      isDemo: false,
    });

    metric("announcements.create", 1, { outcome: "success" });
    return NextResponse.json({ ok: true, announcements });
  } catch {
    metric("announcements.create", 1, { outcome: "error" });
    return NextResponse.json(
      { error: "Gagal mengirim pengumuman." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = (await request.json()) as { adminPin?: string; id?: string };
    if ((body.adminPin || "").trim() !== getAdminPin()) {
      return NextResponse.json({ error: "PIN Admin tidak valid." }, { status: 401 });
    }
    if (!body.id) {
      return NextResponse.json({ error: "ID pengumuman diperlukan." }, { status: 400 });
    }
    const announcements = await removeAnnouncement(body.id);
    metric("announcements.delete", 1, { outcome: "success" });
    return NextResponse.json({ ok: true, announcements });
  } catch {
    return NextResponse.json(
      { error: "Gagal menghapus pengumuman." },
      { status: 500 }
    );
  }
}
