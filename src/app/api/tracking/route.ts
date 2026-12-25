import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import {
  hashPilgrimSecret,
  isMuthawwifAuthorized,
  verifyPilgrimSecret,
} from "@/lib/admin-auth";
import { clearThread } from "@/lib/chat-store";
import { detectZoneAndFloor } from "@/lib/geo";
import {
  deletePilgrim,
  getMeetingPoint,
  getPilgrimById,
  getStorageMode,
  listPilgrims,
  seedDemoPilgrims,
  stripPilgrimSecrets,
  toFamilyWatchMember,
  updatePilgrimStatus,
  upsertPilgrim,
} from "@/lib/tracking-store";
import type {
  FloorDetectionSource,
  LocationSource,
  PilgrimStatus,
  StoredPilgrimLocation,
} from "@/types/tracking";

export const dynamic = "force-dynamic";

function parseListParam(raw: string | null, upper = false): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => (upper ? item.trim().toUpperCase() : item.trim()))
    .filter(Boolean)
    .slice(0, 10);
}

export async function GET(request: NextRequest) {
  const startedAt = performance.now();
  const params = request.nextUrl.searchParams;
  const groupCode = params.get("groupCode") || undefined;
  const watchMode = params.get("watchMode") || "";
  const authorized = isMuthawwifAuthorized(request);

  try {
    const meetingPoint = await getMeetingPoint();

    if (authorized) {
      const pilgrims = (await listPilgrims(groupCode)).map(stripPilgrimSecrets);
      metric("tracking.snapshot", 1, {
        outcome: "success",
        storage: getStorageMode(),
      });
      return NextResponse.json({
        storageMode: getStorageMode(),
        authorized: true,
        pilgrims,
        meetingPoint,
        serverTime: new Date().toISOString(),
      });
    }

    if (watchMode === "family") {
      const familyCodes = parseListParam(params.get("familyCodes"), true);
      const familyIds = parseListParam(params.get("familyIds"), false);

      if (familyCodes.length === 0 && familyIds.length === 0) {
        return NextResponse.json({
          storageMode: getStorageMode(),
          authorized: false,
          watchMode: "family",
          pilgrims: [],
          meetingPoint,
          serverTime: new Date().toISOString(),
        });
      }

      const codesSet = new Set(familyCodes);
      const idsSet = new Set(familyIds);
      const all = await listPilgrims("ALL");
      const safeMembers = all
        .filter((p) => {
          const code = p.familyCode?.trim().toUpperCase();
          return (Boolean(code) && codesSet.has(code!)) || idsSet.has(p.id);
        })
        .map(toFamilyWatchMember);

      metric("tracking.snapshot", 1, {
        outcome: "family_watch",
        storage: getStorageMode(),
      });

      return NextResponse.json({
        storageMode: getStorageMode(),
        authorized: false,
        watchMode: "family",
        pilgrims: safeMembers,
        meetingPoint,
        serverTime: new Date().toISOString(),
      });
    }

    metric("tracking.snapshot", 1, {
      outcome: "success",
      storage: getStorageMode(),
    });

    return NextResponse.json({
      storageMode: getStorageMode(),
      authorized: false,
      pilgrims: [],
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
    const body = (await request.json()) as Partial<StoredPilgrimLocation> & {
      manualFloor?: string;
      pilgrimSecret?: string;
    };

    const name = (body.name || "").trim();
    const groupCode = (body.groupCode || "KLOTER-12").trim().toUpperCase();

    if (!name) {
      return NextResponse.json(
        { error: "Nama jamaah wajib diisi." },
        { status: 400 }
      );
    }

    const latRawProvided = body.lat !== null && body.lat !== undefined;
    const lngRawProvided = body.lng !== null && body.lng !== undefined;
    if (latRawProvided !== lngRawProvided) {
      return NextResponse.json(
        { error: "Koordinat GPS tidak lengkap." },
        { status: 400 }
      );
    }

    let lat: number | null = null;
    let lng: number | null = null;
    if (latRawProvided && lngRawProvided) {
      const parsedLat = Number(body.lat);
      const parsedLng = Number(body.lng);
      if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLng)) {
        return NextResponse.json(
          { error: "Koordinat GPS (latitude/longitude) tidak valid." },
          { status: 400 }
        );
      }
      lat = parsedLat;
      lng = parsedLng;
    }

    const hasCoords = lat !== null && lng !== null;
    const locationSource: LocationSource = !hasCoords
      ? "manual"
      : body.locationSource === "ip" || body.locationSource === "manual"
        ? body.locationSource
        : "gps";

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

    const detected =
      lat !== null && lng !== null
        ? detectZoneAndFloor(lat, lng, altitude)
        : {
            zoneName: (body.building || "").trim() || "Lokasi Manual (GPS Nonaktif)",
            estimatedFloor: null as string | null,
          };

    const manualFloor = (body.manualFloor || body.floor || "").trim();
    let floor = manualFloor;
    let floorSource: FloorDetectionSource = "manual";

    if (!manualFloor || manualFloor === "auto") {
      if (detected.estimatedFloor) {
        floor = detected.estimatedFloor;
        floorSource = "altitude";
      } else {
        floor = hasCoords
          ? "Belum dikonfirmasi (GPS Datar)"
          : "Belum dikonfirmasi (GPS Nonaktif)";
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

    // O(1) lookup via HGET instead of HGETALL
    const prevRecord = await getPilgrimById(id);
    const isAdmin = isMuthawwifAuthorized(request);

    if (prevRecord?.pilgrimSecretHash && !isAdmin) {
      if (!verifyPilgrimSecret(body.pilgrimSecret, prevRecord.pilgrimSecretHash)) {
        return NextResponse.json(
          { error: "Perangkat tidak berwenang memperbarui data jamaah ini." },
          { status: 403 }
        );
      }
    }

    const rawSecret =
      typeof body.pilgrimSecret === "string" ? body.pilgrimSecret.trim() : "";
    const nextSecretHash =
      prevRecord?.pilgrimSecretHash ||
      (rawSecret.length >= 16 ? hashPilgrimSecret(rawSecret) : undefined);

    const prevTrail = prevRecord?.trail ?? [];
    let nextTrail = prevTrail;
    if (lat !== null && lng !== null) {
      const lastPt = prevTrail[prevTrail.length - 1];
      const movedEnough =
        !lastPt ||
        Math.abs(lastPt.lat - lat) > 0.00004 ||
        Math.abs(lastPt.lng - lng) > 0.00004;
      nextTrail = movedEnough
        ? [...prevTrail, { lat, lng, at: nowIso }].slice(-10)
        : prevTrail;
    }

    // Preserve existing sosTriggeredAt if pilgrim is already in SOS status
    const sosTriggeredAt =
      status === "sos"
        ? prevRecord?.status === "sos" && prevRecord.sosTriggeredAt
          ? prevRecord.sosTriggeredAt
          : nowIso
        : null;

    const normalizedFamilyCode = (body.familyCode || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);
    const familyCode =
      normalizedFamilyCode.length === 6
        ? normalizedFamilyCode
        : prevRecord?.familyCode;

    const record: StoredPilgrimLocation = {
      id,
      name: name.slice(0, 80),
      groupCode: groupCode.slice(0, 24),
      kloter: body.kloter?.trim().slice(0, 60) || undefined,
      phone: body.phone?.trim().slice(0, 24) || undefined,
      hotel: body.hotel?.trim().slice(0, 80) || undefined,
      lat,
      lng,
      locationSource,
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
      sosTriggeredAt,
      trail: nextTrail,
      updatedAt: nowIso,
      familyCode,
      pilgrimSecretHash: nextSecretHash,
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
      pilgrim: stripPilgrimSecrets(saved),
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
      action?: "status" | "delete" | "seed_demo";
      adminPin?: string;
    };

    if (!isMuthawwifAuthorized(request, body.adminPin)) {
      metric("tracking.status_changed", 1, { outcome: "unauthorized" });
      return NextResponse.json(
        { error: "Sesi Muthawwif tidak valid. Silakan login ulang." },
        { status: 401 }
      );
    }

    if (body.action === "seed_demo") {
      const seeded = await seedDemoPilgrims();
      metric("tracking.demo_seeded", 1, { outcome: "success" });
      return NextResponse.json({
        ok: true,
        seeded: true,
        count: seeded.length,
      });
    }

    const id = (body.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "ID jamaah diperlukan." }, { status: 400 });
    }

    if (body.action === "delete") {
      await deletePilgrim(id);
      await clearThread(id);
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
    return NextResponse.json({ ok: true, pilgrim: stripPilgrimSecrets(updated) });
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
