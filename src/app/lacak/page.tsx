"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  LocateFixed,
  Phone,
  Radio,
  Send,
  Settings2,
  ShieldAlert,
  Users,
} from "lucide-react";
import {
  BUILDING_OPTIONS,
  COMMON_GATES,
  detectZoneAndFloor,
  formatDistance,
  haversineDistanceMeters,
} from "@/lib/geo";
import type {
  MeetingPoint,
  PilgrimLocation,
  PilgrimStatus,
} from "@/types/tracking";

interface PilgrimProfile {
  id: string;
  name: string;
  groupCode: string;
  kloter: string;
  phone: string;
  hotel: string;
}

interface GpsReading {
  lat: number;
  lng: number;
  accuracy: number | null;
  altitude: number | null;
  altitudeAccuracy: number | null;
}

const QUICK_FLOORS = [
  { value: "Lantai Dasar / Mataf / Halaman", label: "Lantai Dasar / Mataf" },
  { value: "Lantai 1", label: "Lantai 1" },
  { value: "Lantai 2", label: "Lantai 2" },
  { value: "Roof / Atap (Sath)", label: "Lantai 3 / Atap" },
  { value: "Basement (B1 / Bawah Tanah)", label: "Basement (B1)" },
  { value: "Lantai Hotel 4–20+", label: "Dalam Hotel (Lt. 4+)" },
];

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 640 / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas tidak tersedia"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.65));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function LacakContent() {
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState<PilgrimProfile>({
    id: "",
    name: "",
    groupCode: "KLOTER-12",
    kloter: "",
    phone: "",
    hotel: "",
  });

  const [gps, setGps] = useState<GpsReading | null>(null);
  const [building, setBuilding] = useState<string>("");
  const [floor, setFloor] = useState<string>("Lantai Dasar / Mataf / Halaman");
  const [gateOrLandmark, setGateOrLandmark] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);

  const [status, setStatus] = useState<PilgrimStatus>("normal");
  const [autoSync, setAutoSync] = useState<boolean>(false);
  const [sending, setSending] = useState<boolean>(false);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error" | "sos";
    message: string;
  } | null>(null);

  const [meetingPoint, setMeetingPoint] = useState<MeetingPoint | null>(null);
  const [familyWatchOn, setFamilyWatchOn] = useState<boolean>(false);
  const [familyMembers, setFamilyMembers] = useState<PilgrimLocation[]>([]);
  const autoSyncTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let baseProfile: PilgrimProfile = {
      id: `j-${Math.random().toString(36).slice(2, 10)}`,
      name: "",
      groupCode: "KLOTER-12",
      kloter: "",
      phone: "",
      hotel: "",
    };
    try {
      const saved = localStorage.getItem("manasik_pilgrim_profile");
      if (saved) baseProfile = { ...baseProfile, ...JSON.parse(saved) };
    } catch {}

    const qrGroup = searchParams.get("group");
    const qrHotel = searchParams.get("hotel");
    const qrHotelMadinah = searchParams.get("hotelMadinah");
    const qrGuide = searchParams.get("guide");
    const qrGuidePhone = searchParams.get("guidePhone");

    if (qrGroup || qrHotel) {
      baseProfile = {
        ...baseProfile,
        groupCode: (qrGroup || baseProfile.groupCode).toUpperCase(),
        hotel: qrHotel || baseProfile.hotel,
      };
      try {
        localStorage.setItem(
          "manasik_pilgrim_profile",
          JSON.stringify(baseProfile)
        );
        const prevCard = JSON.parse(
          localStorage.getItem("manasik_id_card") || "{}"
        );
        localStorage.setItem(
          "manasik_id_card",
          JSON.stringify({
            ...prevCard,
            kloter: baseProfile.groupCode,
            hotelMakkah: qrHotel || prevCard.hotelMakkah || "",
            hotelMadinah: qrHotelMadinah || prevCard.hotelMadinah || "",
            guideName: qrGuide || prevCard.guideName || "",
            guidePhone: qrGuidePhone || prevCard.guidePhone || "",
          })
        );
      } catch {}
      setFeedback({
        type: "success",
        message: `Terhubung ke Rombongan ${baseProfile.groupCode}! Cukup tulis nama Anda lalu tekan SOS jika butuh bantuan.`,
      });
      // Strip QR query params after saving so refreshing doesn't overwrite later edits
      window.history.replaceState({}, "", "/lacak");
    }

    setProfile(baseProfile);

    const nav = navigator as Navigator & {
      getBattery?: () => Promise<{ level: number }>;
    };
    if (typeof nav.getBattery === "function") {
      nav
        .getBattery()
        .then((b) => setBatteryLevel(Math.round(b.level * 100)))
        .catch(() => {});
    }

    fetch("/api/tracking/meeting")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.meetingPoint) setMeetingPoint(d.meetingPoint);
      })
      .catch(() => {});
  }, [searchParams]);

  const updateProfileField = <K extends keyof PilgrimProfile>(
    key: K,
    value: PilgrimProfile[K]
  ) => {
    setProfile((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem("manasik_pilgrim_profile", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // Automatically obtain GPS, falling back smoothly to network /api/location so SOS never fails!
  const acquireBestLocation = useCallback(async (): Promise<GpsReading> => {
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      const gpsResult = await new Promise<GpsReading | null>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (pos) =>
            resolve({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy: pos.coords.accuracy ?? null,
              altitude: pos.coords.altitude ?? null,
              altitudeAccuracy: pos.coords.altitudeAccuracy ?? null,
            }),
          () => resolve(null),
          { enableHighAccuracy: true, timeout: 8000, maximumAge: 10000 }
        );
      });
      if (gpsResult) {
        setGps(gpsResult);
        return gpsResult;
      }
    }

    // Fallback to Vercel IP geolocation so SOS STILL sends even if GPS permission denied
    try {
      const res = await fetch("/api/location", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Number.isFinite(data.lat) && Number.isFinite(data.lng)) {
          const fallbackReading: GpsReading = {
            lat: data.lat,
            lng: data.lng,
            accuracy: 500,
            altitude: null,
            altitudeAccuracy: null,
          };
          setGps(fallbackReading);
          return fallbackReading;
        }
      }
    } catch {}

    // Final fallback (Masjidil Haram)
    const defaultReading: GpsReading = {
      lat: 21.4225,
      lng: 39.8262,
      accuracy: null,
      altitude: 295,
      altitudeAccuracy: null,
    };
    setGps(defaultReading);
    return defaultReading;
  }, []);

  const sendLocation = useCallback(
    async (targetStatus: PilgrimStatus, overrideFloor?: string) => {
      const safeName = profile.name.trim() || "Jamaah Tanpa Nama";
      setSending(true);
      try {
        const reading = await acquireBestLocation();
        const detected = detectZoneAndFloor(
          reading.lat,
          reading.lng,
          reading.altitude
        );
        const chosenFloor = overrideFloor || floor;

        const res = await fetch("/api/tracking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: profile.id || undefined,
            name: safeName,
            groupCode: profile.groupCode || "KLOTER-12",
            kloter: profile.kloter,
            phone: profile.phone,
            hotel: profile.hotel,
            lat: reading.lat,
            lng: reading.lng,
            accuracy: reading.accuracy,
            altitude: reading.altitude,
            altitudeAccuracy: reading.altitudeAccuracy,
            building: building || detected.zoneName,
            manualFloor: chosenFloor,
            gateOrLandmark,
            note,
            photoDataUrl,
            batteryLevel,
            status: targetStatus,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal mengirim lokasi.");

        setStatus(targetStatus);
        if (targetStatus === "sos") {
          if (typeof navigator !== "undefined" && "vibrate" in navigator) {
            navigator.vibrate([200, 100, 200]);
          }
          setFeedback({
            type: "sos",
            message: `SINYAL SOS TERKIRIM (${safeName})! Admin sudah menerima lokasi & lantai Anda (${chosenFloor}). Tetap tenang di tempat ya.`,
          });
        } else if (targetStatus === "assistance") {
          setFeedback({
            type: "sos",
            message: `PERMINTAAN BANTUAN KURSI RODA / KELELAHAN TERKIRIM (${safeName} — ${chosenFloor}). Pembimbing akan segera menghampiri Anda.`,
          });
        } else {
          setFeedback({
            type: "success",
            message: `Lokasi Aman terkirim pukul ${new Date().toLocaleTimeString(
              "id-ID"
            )} (${chosenFloor}).`,
          });
        }
      } catch (err) {
        setFeedback({
          type: "error",
          message:
            err instanceof Error
              ? err.message
              : "Gagal mengirim lokasi ke server.",
        });
      } finally {
        setSending(false);
      }
    },
    [
      acquireBestLocation,
      batteryLevel,
      building,
      floor,
      gateOrLandmark,
      note,
      photoDataUrl,
      profile,
    ]
  );

  useEffect(() => {
    if (!autoSync) {
      if (autoSyncTimerRef.current) clearInterval(autoSyncTimerRef.current);
      return;
    }
    autoSyncTimerRef.current = setInterval(() => {
      void sendLocation(status);
    }, 15000);
    return () => {
      if (autoSyncTimerRef.current) clearInterval(autoSyncTimerRef.current);
    };
  }, [autoSync, sendLocation, status]);

  useEffect(() => {
    if (!familyWatchOn || !profile.groupCode.trim()) return;
    let active = true;
    const loadFamily = async () => {
      try {
        const res = await fetch(
          `/api/tracking?groupCode=${encodeURIComponent(
            profile.groupCode.trim()
          )}`,
          { cache: "no-store" }
        );
        if (res.ok && active) {
          const data = await res.json();
          setFamilyMembers(data.pilgrims || []);
        }
      } catch {}
    };
    void loadFamily();
    const timer = setInterval(() => void loadFamily(), 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [familyWatchOn, profile.groupCode]);

  const distanceToMeeting =
    gps && meetingPoint
      ? haversineDistanceMeters(
          gps.lat,
          gps.lng,
          meetingPoint.lat,
          meetingPoint.lng
        )
      : null;

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
            <Radio className="w-6 h-6 text-red-600" />
            SOS &amp; Lacak Cepat Jamaah
          </h1>
          <p className="text-xs sm:text-sm text-[#52635c]">
            Cukup isi <strong>Nama</strong> lalu tekan tombol merah besar — GPS
            &amp; ketinggian lantai otomatis terkirim ke Admin.
          </p>
        </div>

        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#e5e0d5] hover:border-[#0b4f3a] text-xs font-bold text-[#0b4f3a]"
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Dashboard Admin</span>
        </Link>
      </div>

      {/* ULTRA-SIMPLE 1-TAP SOS CARD */}
      <div className="bg-white rounded-3xl border border-[#e5e0d5] p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <label className="block text-xs font-bold text-[#52635c] mb-1.5">
            Nama Jamaah (Tersimpan Otomatis)
          </label>
          <input
            type="text"
            value={profile.name}
            onChange={(e) => updateProfileField("name", e.target.value)}
            placeholder="Tulis nama Anda (mis. Hj. Aminah / Pak Budi)"
            className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#e5e0d5] bg-[#faf8f3] text-base font-semibold focus:outline-none focus:border-[#0b4f3a]"
          />
        </div>

        {/* BIG RED 1-TAP SOS BUTTON */}
        <button
          type="button"
          disabled={sending}
          onClick={() => void sendLocation("sos")}
          className="w-full py-5 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-lg sm:text-xl shadow-lg flex items-center justify-center gap-3 sos-pulse cursor-pointer disabled:opacity-60 transition-transform active:scale-98"
        >
          <AlertTriangle className="w-7 h-7 shrink-0" />
          <span>
            {sending
              ? "MENGIRIM LOKASI..."
              : status === "sos"
                ? "SOS AKTIF — KIRIM ULANG LOKASI"
                : "SAYA TERSESAT (KIRIM SOS)"}
          </span>
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            disabled={sending}
            onClick={() => void sendLocation("assistance")}
            className="py-3 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <span>♿ Butuh Kursi Roda / Lelah</span>
          </button>

          <button
            type="button"
            disabled={sending}
            onClick={() => void sendLocation("normal")}
            className="py-3 px-3 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>
              {status === "sos" || status === "assistance"
                ? "Saya Sudah Aman"
                : "Kirim Lokasi Aman"}
            </span>
          </button>

          <a
            href="tel:911"
            className="py-3 px-3 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-[#17231e] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
          >
            <Phone className="w-4 h-4 text-red-600" />
            <span>Darurat 911</span>
          </a>
        </div>

        {feedback ? (
          <div
            className={`rounded-2xl p-4 border text-xs sm:text-sm font-semibold flex items-start gap-2.5 ${
              feedback.type === "sos"
                ? "bg-red-50 border-red-300 text-red-900"
                : feedback.type === "error"
                  ? "bg-amber-50 border-amber-300 text-amber-900"
                  : "bg-emerald-50 border-emerald-300 text-emerald-900"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-700" />
            ) : (
              <AlertTriangle className="w-5 h-5 shrink-0 text-red-600" />
            )}
            <span>{feedback.message}</span>
          </div>
        ) : null}

        {/* 1-TAP QUICK FLOOR PICKER + PHOTO (NO TYPING!) */}
        <div className="pt-2 border-t border-[#f0ece3] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#52635c] flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#0b4f3a]" />
              Posisi Lantai Sekarang (Ketuk 1x, opsional):
            </span>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f6ecd2] text-[#7a5811] text-xs font-bold cursor-pointer shrink-0">
              <Camera className="w-3.5 h-3.5" />
              <span>{photoDataUrl ? "Foto Siap ✓" : "Foto Pintu"}</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    try {
                      setPhotoDataUrl(await compressImageToDataUrl(f));
                    } catch {}
                  }
                }}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {QUICK_FLOORS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => {
                  setFloor(f.value);
                  if (status === "sos") {
                    void sendLocation("sos", f.value);
                  }
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  floor === f.value
                    ? "bg-[#c89b3c] text-white border-[#c89b3c]"
                    : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5] hover:border-[#c89b3c]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {photoDataUrl ? (
            <div className="flex items-center gap-3 pt-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoDataUrl}
                alt="Preview foto pintu"
                className="w-16 h-12 object-cover rounded-lg border border-[#e5e0d5]"
              />
              <button
                type="button"
                onClick={() => setPhotoDataUrl(null)}
                className="text-xs font-bold text-red-600 underline cursor-pointer"
              >
                Hapus Foto
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* MEETING POINT BANNER */}
      {meetingPoint ? (
        <div className="bg-blue-50/80 border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold uppercase text-blue-800">
              ★ Titik Kumpul Rombongan ({meetingPoint.groupCode})
            </span>
            <p className="font-bold text-sm text-blue-950">
              {meetingPoint.title} — {meetingPoint.gateOrLandmark}
            </p>
            <p className="text-xs text-blue-900">
              {meetingPoint.building} • {meetingPoint.floor}
              {distanceToMeeting !== null
                ? ` • ± ${formatDistance(distanceToMeeting)}`
                : ""}
            </p>
          </div>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${meetingPoint.lat},${meetingPoint.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-700 text-white text-xs font-bold shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Arahkan ke Titik Kumpul
          </a>
        </div>
      ) : null}

      {/* COLLAPSIBLE OPTIONAL SETTINGS & FAMILY PAIRING */}
      <div className="bg-white rounded-2xl border border-[#e5e0d5] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="w-full px-5 py-4 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-[#faf8f3]"
        >
          <span className="font-bold text-sm text-[#17231e] flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-[#0b4f3a]" />
            Detail Opsional (Kode Rombongan, Pintu, Auto-Lacak &amp; Pantau
            Keluarga)
          </span>
          {showAdvanced ? (
            <ChevronUp className="w-4 h-4 text-[#52635c]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#52635c]" />
          )}
        </button>

        {showAdvanced ? (
          <div className="p-5 pt-2 border-t border-[#f0ece3] space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#52635c] mb-1">
                  Kode Rombongan
                </label>
                <input
                  type="text"
                  value={profile.groupCode}
                  onChange={(e) =>
                    updateProfileField("groupCode", e.target.value.toUpperCase())
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#52635c] mb-1">
                  No. WhatsApp / HP
                </label>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => updateProfileField("phone", e.target.value)}
                  placeholder="62812xxxxxxx"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#52635c] mb-1">
                  No. Kamar / Kloter
                </label>
                <input
                  type="text"
                  value={profile.kloter}
                  onChange={(e) => updateProfileField("kloter", e.target.value)}
                  placeholder="Kamar 804"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#52635c] mb-1">
                  Nama Hotel
                </label>
                <input
                  type="text"
                  value={profile.hotel}
                  onChange={(e) => updateProfileField("hotel", e.target.value)}
                  placeholder="Pullman Zamzam Makkah"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#52635c] mb-1">
                  Gedung / Area (Opsional)
                </label>
                <select
                  value={building}
                  onChange={(e) => setBuilding(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs font-semibold"
                >
                  <option value="">Deteksi Otomatis dari GPS</option>
                  {BUILDING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#52635c] mb-1">
                  Nomor Pintu / Patokan
                </label>
                <input
                  type="text"
                  value={gateOrLandmark}
                  onChange={(e) => setGateOrLandmark(e.target.value)}
                  placeholder="Contoh: Pintu King Fahd 79"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {COMMON_GATES.slice(0, 5).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGateOrLandmark(g)}
                  className="px-2.5 py-1 rounded-lg bg-[#faf8f3] border border-[#e5e0d5] text-[11px] font-medium text-[#52635c] cursor-pointer"
                >
                  {g}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Catatan singkat (mis. duduk dekat tiang AC, baju putih)"
              className="w-full px-3.5 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#17231e] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSync}
                  onChange={(e) => setAutoSync(e.target.checked)}
                  className="w-4 h-4 accent-[#0b4f3a]"
                />
                <span>Auto-kirim lokasi tiap 15 detik</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setGps({
                    lat: 21.4227 + (Math.random() - 0.5) * 0.001,
                    lng: 39.8263 + (Math.random() - 0.5) * 0.001,
                    accuracy: 8,
                    altitude: 304,
                    altitudeAccuracy: 5,
                  });
                  setBuilding("Masjidil Haram");
                  setFeedback({
                    type: "success",
                    message: "Mode simulasi koordinat Masjidil Haram aktif.",
                  });
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#f6ecd2] text-[#7a5811] text-xs font-bold cursor-pointer"
              >
                <LocateFixed className="w-3.5 h-3.5" /> Simulasi Makkah
              </button>
            </div>

            {/* Family Pairing */}
            <div className="pt-3 border-t border-[#f0ece3] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#17231e] flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#0b4f3a]" />
                  Pantau Keluarga / Pasangan ({profile.groupCode})
                </span>
                <button
                  type="button"
                  onClick={() => setFamilyWatchOn((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    familyWatchOn
                      ? "bg-[#0b4f3a] text-white"
                      : "bg-[#faf8f3] border border-[#e5e0d5] text-[#17231e]"
                  }`}
                >
                  {familyWatchOn ? "Aktif" : "Aktifkan"}
                </button>
              </div>

              {familyWatchOn ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {familyMembers.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-[#e5e0d5] bg-[#faf8f3] p-3 space-y-1 text-xs"
                    >
                      <div className="flex justify-between font-bold">
                        <span>{m.name}</span>
                        <span
                          className={
                            m.status === "sos"
                              ? "text-red-600"
                              : "text-emerald-700"
                          }
                        >
                          {m.status === "sos" ? "SOS" : "Aman"}
                        </span>
                      </div>
                      <p className="text-[#0b4f3a] font-semibold">
                        {m.building} • {m.floor}
                      </p>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#0b4f3a] underline"
                      >
                        <ExternalLink className="w-3 h-3" /> Rute Maps
                      </a>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function LacakPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-[#52635c]">
          Memuat halaman SOS...
        </div>
      }
    >
      <LacakContent />
    </Suspense>
  );
}
