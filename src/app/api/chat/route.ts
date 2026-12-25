import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import {
  hashPilgrimSecret,
  isMuthawwifAuthorized,
  verifyPilgrimSecret,
} from "@/lib/admin-auth";
import {
  appendMessage,
  getThreadSummary,
  listMessages,
  listThreadSummaries,
  markThreadRead,
} from "@/lib/chat-store";
import { getPilgrimById, upsertPilgrim } from "@/lib/tracking-store";
import type {
  ChatLocationPayload,
  ChatMessageKind,
  ChatSenderRole,
} from "@/types/chat";
import type { StoredPilgrimLocation } from "@/types/tracking";

export const dynamic = "force-dynamic";

function sanitizePlainText(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractPilgrimSecret(
  request: NextRequest,
  bodySecret?: string
): string {
  if (typeof bodySecret === "string" && bodySecret.trim()) {
    return bodySecret.trim();
  }
  const headerSecret = request.headers.get("x-pilgrim-secret");
  if (headerSecret && headerSecret.trim()) {
    return headerSecret.trim();
  }
  const querySecret = request.nextUrl.searchParams.get("secret");
  return (querySecret || "").trim();
}

export async function GET(request: NextRequest) {
  const isAdmin = isMuthawwifAuthorized(request);
  const params = request.nextUrl.searchParams;
  const pilgrimId = (params.get("pilgrimId") || "").trim();
  const since = params.get("since") || undefined;

  try {
    if (!pilgrimId) {
      if (!isAdmin) {
        return NextResponse.json(
          { error: "Sesi Muthawwif diperlukan." },
          { status: 401 }
        );
      }
      const threads = await listThreadSummaries();
      const totalUnreadByMuthawwif = threads.reduce(
        (sum, t) => sum + (t.unreadByMuthawwif || 0),
        0
      );
      return NextResponse.json({
        threads,
        totalUnreadByMuthawwif,
      });
    }

    if (!isAdmin) {
      const secret = extractPilgrimSecret(request);
      if (secret.length < 16) {
        return NextResponse.json(
          { error: "Autentikasi perangkat jamaah diperlukan." },
          { status: 401 }
        );
      }
      const pilgrim = await getPilgrimById(pilgrimId);
      if (!pilgrim) {
        return NextResponse.json({ messages: [], summary: null });
      }
      if (
        !pilgrim.pilgrimSecretHash ||
        !verifyPilgrimSecret(secret, pilgrim.pilgrimSecretHash)
      ) {
        return NextResponse.json(
          { error: "Perangkat tidak berwenang mengakses chat jamaah ini." },
          { status: 403 }
        );
      }
    }

    const [messages, summary] = await Promise.all([
      listMessages(pilgrimId, since),
      getThreadSummary(pilgrimId),
    ]);

    return NextResponse.json({ messages, summary });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Gagal memuat pesan chat.",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      pilgrimId?: string;
      senderRole?: string;
      senderName?: string;
      text?: string;
      kind?: string;
      location?: Partial<ChatLocationPayload> | null;
      pilgrimSecret?: string;
    };

    const pilgrimId = sanitizePlainText(body.pilgrimId || "").slice(0, 80);
    if (!pilgrimId) {
      return NextResponse.json(
        { error: "ID jamaah wajib diisi." },
        { status: 400 }
      );
    }

    const text = sanitizePlainText(body.text || "");
    if (text.length < 1 || text.length > 500) {
      return NextResponse.json(
        { error: "Pesan harus berisi 1–500 karakter." },
        { status: 400 }
      );
    }

    const kind: ChatMessageKind =
      body.kind === "location" ||
      body.kind === "meeting_point" ||
      body.kind === "quick_reply"
        ? body.kind
        : "text";

    let location: ChatLocationPayload | undefined;
    if (body.location && typeof body.location === "object") {
      const lat = Number(body.location.lat);
      const lng = Number(body.location.lng);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        const label = body.location.label
          ? sanitizePlainText(String(body.location.label)).slice(0, 140)
          : undefined;
        location = { lat, lng, label: label || undefined };
      }
    }

    const senderRole: ChatSenderRole =
      body.senderRole === "muthawwif" ? "muthawwif" : "pilgrim";
    const isAdmin = isMuthawwifAuthorized(request);
    const sanitizedSenderName = sanitizePlainText(
      body.senderName || (senderRole === "muthawwif" ? "Muthawwif" : "Jamaah")
    ).slice(0, 80);

    if (senderRole === "muthawwif") {
      if (!isAdmin) {
        return NextResponse.json(
          { error: "Sesi Muthawwif tidak valid." },
          { status: 401 }
        );
      }
    } else {
      const secret = extractPilgrimSecret(request, body.pilgrimSecret);
      if (secret.length < 16) {
        return NextResponse.json(
          { error: "Autentikasi perangkat jamaah diperlukan." },
          { status: 401 }
        );
      }

      const existing = await getPilgrimById(pilgrimId);
      if (existing) {
        if (
          !existing.pilgrimSecretHash ||
          !verifyPilgrimSecret(secret, existing.pilgrimSecretHash)
        ) {
          return NextResponse.json(
            { error: "Perangkat tidak berwenang mengirim pesan atas nama jamaah ini." },
            { status: 403 }
          );
        }
      } else {
        const nowIso = new Date().toISOString();
        const bootstrap: StoredPilgrimLocation = {
          id: pilgrimId,
          name: sanitizedSenderName || "Jamaah",
          groupCode: "KLOTER-12",
          lat: location ? location.lat : null,
          lng: location ? location.lng : null,
          locationSource: location ? "gps" : "manual",
          building: location?.label || "Belum kirim GPS",
          zoneDetected: location?.label || "Lokasi Manual (GPS Nonaktif)",
          floor: "Belum dikonfirmasi (GPS Nonaktif)",
          floorSource: "unknown",
          status: "normal",
          sosTriggeredAt: null,
          updatedAt: nowIso,
          pilgrimSecretHash: hashPilgrimSecret(secret),
          isDemo: false,
        };
        await upsertPilgrim(bootstrap);
      }
    }

    const result = await appendMessage({
      pilgrimId,
      senderRole,
      senderName: sanitizedSenderName || (senderRole === "muthawwif" ? "Muthawwif" : "Jamaah"),
      text,
      kind,
      location,
    });

    metric("chat.message_sent", 1, { sender_role: senderRole, kind });
    return NextResponse.json({
      ok: true,
      message: result.message,
      summary: result.summary,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Gagal mengirim pesan chat.",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      pilgrimId?: string;
      pilgrimSecret?: string;
    };
    const pilgrimId = sanitizePlainText(body.pilgrimId || "").slice(0, 80);
    if (!pilgrimId) {
      return NextResponse.json(
        { error: "ID jamaah wajib diisi." },
        { status: 400 }
      );
    }

    const isAdmin = isMuthawwifAuthorized(request);
    if (isAdmin) {
      const summary = await markThreadRead(pilgrimId, "muthawwif");
      return NextResponse.json({ ok: true, summary });
    }

    const secret = extractPilgrimSecret(request, body.pilgrimSecret);
    if (secret.length < 16) {
      return NextResponse.json(
        { error: "Autentikasi perangkat jamaah diperlukan." },
        { status: 401 }
      );
    }

    const pilgrim = await getPilgrimById(pilgrimId);
    if (!pilgrim) {
      return NextResponse.json({ ok: true, summary: null });
    }
    if (
      !pilgrim.pilgrimSecretHash ||
      !verifyPilgrimSecret(secret, pilgrim.pilgrimSecretHash)
    ) {
      return NextResponse.json(
        { error: "Perangkat tidak berwenang menandai chat ini." },
        { status: 403 }
      );
    }

    const summary = await markThreadRead(pilgrimId, "pilgrim");
    return NextResponse.json({ ok: true, summary });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Gagal memperbarui status baca chat.",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
