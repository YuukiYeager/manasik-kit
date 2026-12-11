import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { isMuthawwifAuthorized } from "@/lib/admin-auth";
import { detectZoneAndFloor } from "@/lib/geo";
import {
  deletePilgrim,
  getMeetingPoint,
  getStorageMode,
  listPilgrims,
  updatePilgrimStatus,
  upsertPilgrim,
} from "@/lib/tracking-store";
import type { FloorDetectionSource, PilgrimLocation, PilgrimStatus } from "@/types/tracking";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const startedAt = performance.now();
  const groupCode = request.nextUrl.searchParams.get("groupCode") || undefined;
  const authorized = isMuthawwifAuthorized(request);

  try {
    const meetingPoint = await getMeetingPoint();
    // Only Muthawwif with a valid session cookie can read pilgrim coordinates & personal info
    const pilgrims = authorized ? await listPilgrims(groupCode) : [];

    metric("tracking.snapshot", 1, {
      outcome: "success",
      storage: getStorageMode(),
    });

    return NextResponse.json({
      storageMode: getStorageMode(),
      authorized,
      pilgrims,
      meetingPoint,
      serverTime: new Date().toISOString(),
    });
  } catch (error) {
    metric("tracking.snapshot", 1, {
      outcome: "error",
      storage: getStorageMode(),
    });
    return NextResponse.json(
      {
        error: "Gagal memuat data pelacakan jamaah.",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  } finally {
    metric("tracking.snapshot_duration_ms", performance.now() - startedAt);
  }
}

export async function POST(request: NextRequest) {
  const startedAt = performance.now();

  try {
    const body = (await request.json()) as Partial<PilgrimLocation> & {
      manualFloor?: string;
    };

    const name = (body.name || "").trim();
    const groupCode = (body.groupCode || "KLOTER-12").trim().toUpperCase();
    const lat = Number(body.lat);
    const lng = Number(body.lng);

    if (!name) {
      return NextResponse.json(
        { error: "Nama jamaah wajib diisi." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return NextResponse.json(
        { error: "Koordinat GPS (latitude/longitude) tidak valid." },
        { status: 400 }
      );
    }

    const altitude =
      typeof body.altitude === "number" && Number.isFinite(body.altitude)
        ? body.altitude
        : null;
    const accuracy =
      typeof body.accuracy === "number" && Number.isFinite(body.accuracy)
        ? body.accuracy
        : null;
    const altitudeAccuracy =
      typeof body.altitudeAccuracy === "number" &&
      Number.isFinite(body.altitudeAccuracy)
        ? body.altitudeAccuracy
        : null;

    const detected = detectZoneAndFloor(lat, lng, altitude);

    const manualFloor = (body.manualFloor || body.floor || "").trim();
    let floor = manualFloor;
    let floorSource: FloorDetectionSource = "manual";

    if (!manualFloor || manualFloor === "auto") {
      if (detected.estimatedFloor) {
        floor = detected.estimatedFloor;
        floorSource = "altitude";
      } else {
        floor = "Belum dikonfirmasi (GPS Datar)";
        floorSource = "unknown";
      }
    }

    // Cap photo data URL size to ~250KB for safe storage
    const photoDataUrl =
      typeof body.photoDataUrl === "string" &&
      body.photoDataUrl.startsWith("data:image/") &&
      body.photoDataUrl.length <= 350_000
        ? body.photoDataUrl
        : null;

    const status: PilgrimStatus =
      body.status === "sos" ||
      body.status === "assistance" ||
      body.status === "found"
        ? body.status
        : "normal";

    const id =
      (body.id || "").trim() ||
      `j-${groupCode.toLowerCase()}-${name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 24)}`;

    const nowIso = new Date().toISOString();

    // Preserve up to last 10 GPS breadcrumbs for this pilgrim
    const existingList = await listPilgrims("ALL");
    const prevRecord = existingList.find((p) => p.id === id);
    const prevTrail = prevRecord?.trail ?? [];
    const lastPt = prevTrail[prevTrail.length - 1];
    const movedEnough =
      !lastPt ||
      Math.abs(lastPt.lat - lat) > 0.00004 ||
      Math.abs(lastPt.lng - lng) > 0.00004;
    const nextTrail = movedEnough
      ? [...prevTrail, { lat, lng, at: nowIso }].slice(-10)
      : prevTrail;

    const record: PilgrimLocation = {
      id,
      name: name.slice(0, 80),
      groupCode: groupCode.slice(0, 24),
      kloter: body.kloter?.trim().slice(0, 60) || undefined,
      phone: body.phone?.trim().slice(0, 24) || undefined,
      hotel: body.hotel?.trim().slice(0, 80) || undefined,
      lat,
      lng,
      accuracy,
      altitude,
      altitudeAccuracy,
      building: (body.building || "").trim() || detected.zoneName,
      zoneDetected: detected.zoneName,
      floor,
      floorSource,
      estimatedFloorFromAltitude: detected.estimatedFloor,
      gateOrLandmark: body.gateOrLandmark?.trim().slice(0, 120) || undefined,
      note: body.note?.trim().slice(0, 300) || undefined,
      photoDataUrl,
      batteryLevel:
        typeof body.batteryLevel === "number" &&
        Number.isFinite(body.batteryLevel)
          ? Math.max(0, Math.min(100, Math.round(body.batteryLevel)))
          : null,
      status,
      sosTriggeredAt: status === "sos" ? nowIso : null,
      trail: nextTrail,
      updatedAt: nowIso,
      isDemo: false,
    };

    const saved = await upsertPilgrim(record);

    metric("tracking.location_update", 1, {
      outcome: "success",
      status,
      floor_source: floorSource,
    });
    if (status === "sos") {
      metric("tracking.sos_triggered", 1, { outcome: "success" });
    }

    return NextResponse.json({
      ok: true,
      storageMode: getStorageMode(),
      pilgrim: saved,
    });
  } catch (error) {
    metric("tracking.location_update", 1, { outcome: "error" });
    return NextResponse.json(
      {
        error: "Gagal menyimpan lokasi jamaah.",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  } finally {
    metric("tracking.location_update_duration_ms", performance.now() - startedAt);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      id?: string;
      status?: PilgrimStatus;
      note?: string;
      action?: "status" | "delete";
      adminPin?: string;
    };

    const id = (body.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "ID jamaah diperlukan." }, { status: 400 });
    }

    if (!isMuthawwifAuthorized(request, body.adminPin)) {
      metric("tracking.status_changed", 1, { outcome: "unauthorized" });
      return NextResponse.json(
        { error: "Sesi Muthawwif tidak valid. Silakan login ulang." },
        { status: 401 }
      );
    }

    if (body.action === "delete") {
      await deletePilgrim(id);
      metric("tracking.pilgrim_deleted", 1, { outcome: "success" });
      return NextResponse.json({ ok: true, deletedId: id });
    }

    const nextStatus: PilgrimStatus =
      body.status === "sos" ||
      body.status === "assistance" ||
      body.status === "found"
        ? body.status
        : "normal";

    const updated = await updatePilgrimStatus(id, nextStatus, body.note);
    if (!updated) {
      return NextResponse.json(
        { error: "Data jamaah tidak ditemukan." },
        { status: 404 }
      );
    }

    metric("tracking.status_changed", 1, { outcome: "success", status: nextStatus });
    return NextResponse.json({ ok: true, pilgrim: updated });
  } catch (error) {
    metric("tracking.status_changed", 1, { outcome: "error" });
    return NextResponse.json(
      {
        error: "Gagal memperbarui status jamaah.",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
