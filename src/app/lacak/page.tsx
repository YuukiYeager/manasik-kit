"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Layers,
  LocateFixed,
  MessageCircle,
  Phone,
  Plus,
  Radio,
  Send,
  Settings2,
  Users,
  X,
} from "lucide-react";
import PilgrimChatDrawer from "@/components/PilgrimChatDrawer";
import {
  BUILDING_OPTIONS,
  COMMON_GATES,
  detectZoneAndFloor,
} from "@/lib/geo";
import type {
  FamilyWatchMember,
  LocationSource,
  PilgrimStatus,
} from "@/types/tracking";

interface PilgrimProfile {
  id: string;
  name: string;
  groupCode: string;
  kloter: string;
  phone: string;
  hotel: string;
  familyCode: string;
}

interface GpsReading {
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  altitude: number | null;
  altitudeAccuracy: number | null;
  source: LocationSource;
}

function generateFamilyCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint8Array(6);
    crypto.getRandomValues(arr);
    for (let i = 0; i < 6; i++) {
      code += chars[arr[i] % chars.length];
    }
    return code;
  }
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function getOrCreatePilgrimSecret(): string {
  const key = "manasik_pilgrim_secret_v1";
  try {
    const existing = localStorage.getItem(key);
    if (existing && existing.length >= 16) return existing;
  } catch {}
  let secret = "";
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    secret = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } else {
    secret = `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`.slice(
      0,
      32
    );
  }
  try {
    localStorage.setItem(key, secret);
  } catch {}
  return secret;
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
    familyCode: "",
  });
  const [pilgrimSecret, setPilgrimSecret] = useState<string>("");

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

  const [familyWatchOn, setFamilyWatchOn] = useState<boolean>(false);
  const [familyMembers, setFamilyMembers] = useState<FamilyWatchMember[]>([]);
  const [savedFamilyCodes, setSavedFamilyCodes] = useState<string[]>([]);
  const [familyCodeInput, setFamilyCodeInput] = useState<string>("");
  const [familyCodeCopied, setFamilyCodeCopied] = useState<boolean>(false);
  const [familyError, setFamilyError] = useState<string>("");
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [chatUnread, setChatUnread] = useState<number>(0);
  const autoOpenedOpeningSentRef = useRef<boolean>(false);
  const autoSyncTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sendLocationRef = useRef<
    | ((
        targetStatus: PilgrimStatus,
        overrideFloor?: string,
        isAutoSync?: boolean
      ) => Promise<void>)
    | null
  >(null);
  const statusRef = useRef<PilgrimStatus>(status);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    let baseProfile: PilgrimProfile = {
      id: `j-${Math.random().toString(36).slice(2, 10)}`,
      name: "",
      groupCode: "KLOTER-12",
      kloter: "",
      phone: "",
      hotel: "",
      familyCode: generateFamilyCode(),
    };
    try {
      const saved = localStorage.getItem("manasik_pilgrim_profile");
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PilgrimProfile>;
        baseProfile = {
          ...baseProfile,
          ...parsed,
          familyCode:
            parsed.familyCode && parsed.familyCode.length === 6
              ? parsed.familyCode.toUpperCase()
              : generateFamilyCode(),
        };
      }
      localStorage.setItem(
        "manasik_pilgrim_profile",
        JSON.stringify(baseProfile)
      );
      const savedCodes = localStorage.getItem("manasik_family_codes_v1");
      if (savedCodes) {
        const arr = JSON.parse(savedCodes);
        if (Array.isArray(arr)) setSavedFamilyCodes(arr);
      }
    } catch {}
    setPilgrimSecret(getOrCreatePilgrimSecret());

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

  // Automatically obtain GPS, falling back to network /api/location, otherwise manual mode (NO fake Ka'bah coordinates)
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
              source: "gps",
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

    // Fallback to IP geolocation (marked explicitly as locationSource: "ip")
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
            source: "ip",
          };
          setGps(fallbackReading);
          return fallbackReading;
        }
      }
    } catch {}

    // Neither GPS nor IP location succeeded: send null coordinates with manual flag
    const manualReading: GpsReading = {
      lat: null,
      lng: null,
      accuracy: null,
      altitude: null,
      altitudeAccuracy: null,
      source: "manual",
    };
    setGps(manualReading);
    return manualReading;
  }, []);

  const sendLocation = useCallback(
    async (
      targetStatus: PilgrimStatus,
      overrideFloor?: string,
      isAutoSync = false
    ) => {
      const safeName = profile.name.trim() || "Jamaah Tanpa Nama";
      setSending(true);
      try {
        const reading = await acquireBestLocation();
        const hasCoords = reading.lat !== null && reading.lng !== null;
        const detected = hasCoords
          ? detectZoneAndFloor(reading.lat!, reading.lng!, reading.altitude)
          : {
              zoneName: building || "Lokasi Manual (GPS Nonaktif)",
              estimatedFloor: null as string | null,
            };
        const chosenFloor = overrideFloor || floor;
        const activeSecret = pilgrimSecret || getOrCreatePilgrimSecret();
        if (!pilgrimSecret) setPilgrimSecret(activeSecret);

        const res = await fetch("/api/tracking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: profile.id || undefined,
            pilgrimSecret: activeSecret,
            familyCode: profile.familyCode || undefined,
            name: safeName,
            groupCode: profile.groupCode || "KLOTER-12",
            kloter: profile.kloter,
            phone: profile.phone,
            hotel: profile.hotel,
            lat: reading.lat,
            lng: reading.lng,
            locationSource: reading.source,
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
        const gpsWarning =
          reading.source === "manual"
            ? " ⚠️ GPS tidak aktif/terdeteksi — silakan nyalakan GPS atau isi Gedung & Nomor Pintu secara manual di bawah."
            : reading.source === "ip"
              ? " (Koordinat menggunakan perkiraan jaringan/IP — aktifkan GPS untuk lokasi lebih akurat.)"
              : "";
        if (reading.source === "manual") {
          setShowAdvanced(true);
        }

        if (targetStatus === "sos") {
          if (typeof navigator !== "undefined" && "vibrate" in navigator) {
            navigator.vibrate([200, 100, 200]);
          }
          setFeedback({
            type: "sos",
            message: `SINYAL SOS TERKIRIM (${safeName})! Pembimbing sudah menerima laporan & lantai Anda (${chosenFloor}). Tetap tenang di tempat ya.${gpsWarning}`,
          });
        } else if (targetStatus === "assistance") {
          setFeedback({
            type: "sos",
            message: `PERMINTAAN BANTUAN KURSI RODA / KELELAHAN TERKIRIM (${safeName} — ${chosenFloor}). Pembimbing akan segera menghampiri Anda.${gpsWarning}`,
          });
        } else {
          setFeedback({
            type: reading.source === "manual" ? "error" : "success",
            message: `Lokasi Aman terkirim pukul ${new Date().toLocaleTimeString(
              "id-ID"
            )} (${chosenFloor}).${gpsWarning}`,
          });
        }

        // Auto-open chat drawer on explicit SOS or wheelchair/fatigue press (not background autoSync)
        if (
          !isAutoSync &&
          (targetStatus === "sos" || targetStatus === "assistance") &&
          profile.id
        ) {
          setChatOpen(true);
          if (!autoOpenedOpeningSentRef.current) {
            autoOpenedOpeningSentRef.current = true;
            try {
              const checkRes = await fetch(
                `/api/chat?pilgrimId=${encodeURIComponent(profile.id)}`,
                {
                  headers: { "x-pilgrim-secret": activeSecret },
                  cache: "no-store",
                }
              );
              const checkData = checkRes.ok ? await checkRes.json() : null;
              const existingMsgs = Array.isArray(checkData?.messages)
                ? checkData.messages
                : [];
              if (existingMsgs.length === 0) {
                const openingText =
                  targetStatus === "sos"
                    ? `Saya tersesat dan membutuhkan bantuan segera (${chosenFloor}${
                        gateOrLandmark ? ` • ${gateOrLandmark}` : ""
                      }).`
                    : `Saya membutuhkan bantuan kursi roda / kelelahan (${chosenFloor}${
                        gateOrLandmark ? ` • ${gateOrLandmark}` : ""
                      }).`;
                await fetch("/api/chat", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    pilgrimId: profile.id,
                    pilgrimSecret: activeSecret,
                    senderRole: "pilgrim",
                    senderName: safeName,
                    text: openingText,
                    kind: "quick_reply",
                    location: hasCoords
                      ? {
                          lat: reading.lat!,
                          lng: reading.lng!,
                          label: gateOrLandmark || building || chosenFloor,
                        }
                      : undefined,
                  }),
                });
              }
            } catch {
              // ignore opening chat error so SOS flow never fails
            }
          }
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
      pilgrimSecret,
      profile,
    ]
  );

  useEffect(() => {
    sendLocationRef.current = sendLocation;
  }, [sendLocation]);

  useEffect(() => {
    if (!autoSync) {
      if (autoSyncTimerRef.current) clearInterval(autoSyncTimerRef.current);
      autoSyncTimerRef.current = null;
      return;
    }
    autoSyncTimerRef.current = setInterval(() => {
      if (sendLocationRef.current) {
        void sendLocationRef.current(statusRef.current, undefined, true);
      }
    }, 15000);
    return () => {
      if (autoSyncTimerRef.current) clearInterval(autoSyncTimerRef.current);
      autoSyncTimerRef.current = null;
    };
  }, [autoSync]);

  const addFamilyCode = () => {
    const clean = familyCodeInput
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);
    if (clean.length !== 6) {
      setFamilyError("Masukkan 6 karakter kode keluarga (huruf/angka).");
      return;
    }
    setFamilyError("");
    setSavedFamilyCodes((prev) => {
      if (prev.includes(clean)) return prev;
      const next = [...prev, clean].slice(0, 10);
      try {
        localStorage.setItem("manasik_family_codes_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
    setFamilyCodeInput("");
    setFamilyWatchOn(true);
  };

  const removeFamilyCode = (code: string) => {
    setSavedFamilyCodes((prev) => {
      const next = prev.filter((c) => c !== code);
      try {
        localStorage.setItem("manasik_family_codes_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  useEffect(() => {
    if (!familyWatchOn || savedFamilyCodes.length === 0) {
      setFamilyMembers([]);
      return;
    }
    let active = true;
    const loadFamily = async () => {
      try {
        const res = await fetch(
          `/api/tracking?watchMode=family&familyCodes=${encodeURIComponent(
            savedFamilyCodes.join(",")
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
  }, [familyWatchOn, savedFamilyCodes]);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
            <Radio className="w-6 h-6 text-red-600" />
            SOS &amp; Lacak Cepat Jamaah
          </h1>
          <p className="text-xs sm:text-sm text-[#52635c]">
            Cukup isi <strong>Nama</strong> lalu tekan tombol merah besar — GPS
            &amp; ketinggian lantai otomatis terkirim ke Muthawwif / Pembimbing.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setChatOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-bold text-sm shadow-sm cursor-pointer shrink-0 min-h-[44px]"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>Chat Muthawwif</span>
          {chatUnread > 0 ? (
            <span className="inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full bg-red-600 text-white text-xs font-extrabold">
              {chatUnread}
            </span>
          ) : null}
        </button>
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
                    source: "gps",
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
                  Pantau Keluarga / Pasangan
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

              {/* Own 6-char shareable code */}
              {profile.familyCode ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50/70 border border-emerald-200 px-3 py-2 text-xs">
                  <span>
                    Kode Keluarga Anda:{" "}
                    <strong className="font-mono tracking-wider text-[#0b4f3a] text-sm">
                      {profile.familyCode}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(profile.familyCode).catch(() => {});
                      setFamilyCodeCopied(true);
                      setTimeout(() => setFamilyCodeCopied(false), 1800);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-[#0b4f3a] font-bold cursor-pointer"
                  >
                    {familyCodeCopied ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {familyCodeCopied ? "Tersalin" : "Salin Kode"}
                  </button>
                </div>
              ) : null}

              {/* Add family code input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={familyCodeInput}
                  onChange={(e) =>
                    setFamilyCodeInput(
                      e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")
                    )
                  }
                  placeholder="Kode 6 karakter pasangan/keluarga"
                  className="flex-1 px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs font-mono uppercase tracking-wider"
                />
                <button
                  type="button"
                  onClick={addFamilyCode}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah
                </button>
              </div>
              {familyError ? (
                <p className="text-[11px] font-semibold text-red-600">
                  {familyError}
                </p>
              ) : null}

              {savedFamilyCodes.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {savedFamilyCodes.map((code) => (
                    <span
                      key={code}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#faf8f3] border border-[#e5e0d5] text-[11px] font-mono font-bold text-[#17231e]"
                    >
                      {code}
                      <button
                        type="button"
                        onClick={() => removeFamilyCode(code)}
                        aria-label={`Hapus kode ${code}`}
                        className="text-[#52635c] hover:text-red-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}

              {familyWatchOn ? (
                savedFamilyCodes.length === 0 ? (
                  <p className="text-xs text-[#52635c] bg-[#faf8f3] border border-[#e5e0d5] rounded-xl p-3">
                    Masukkan kode keluarga 6 karakter milik pasangan/keluarga
                    Anda untuk mulai memantau.
                  </p>
                ) : familyMembers.length === 0 ? (
                  <p className="text-xs text-[#52635c] bg-[#faf8f3] border border-[#e5e0d5] rounded-xl p-3">
                    Belum ada anggota keluarga yang terhubung / mengirim lokasi
                    dengan kode tersebut. Minta keluarga menekan &ldquo;Kirim
                    Lokasi Aman&rdquo; di HP mereka terlebih dahulu.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {familyMembers.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl border border-[#e5e0d5] bg-[#faf8f3] p-3 space-y-1 text-xs"
                      >
                        <div className="flex justify-between gap-2 font-bold">
                          <span className="truncate">{m.name}</span>
                          <span
                            className={
                              m.status === "sos"
                                ? "text-red-600 shrink-0"
                                : m.status === "assistance"
                                  ? "text-orange-600 shrink-0"
                                  : "text-emerald-700 shrink-0"
                            }
                          >
                            {m.status === "sos"
                              ? "SOS"
                              : m.status === "assistance"
                                ? "Bantuan"
                                : "Aman"}
                          </span>
                        </div>
                        <p className="text-[#0b4f3a] font-semibold">
                          {m.building} • {m.floor}
                        </p>
                        {m.gateOrLandmark ? (
                          <p className="text-[11px] text-[#52635c]">
                            Patokan: {m.gateOrLandmark}
                          </p>
                        ) : null}
                        {m.locationSource && m.locationSource !== "gps" ? (
                          <p className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded inline-block">
                            {m.locationSource === "manual"
                              ? "GPS Nonaktif / Lokasi Manual"
                              : "Perkiraan Lokasi IP"}
                          </p>
                        ) : null}
                        <div>
                          {m.lat !== null && m.lng !== null ? (
                            <a
                              href={`https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-[#0b4f3a] underline"
                            >
                              <ExternalLink className="w-3 h-3" /> Rute Maps
                            </a>
                          ) : (
                            <span className="text-[11px] text-[#52635c]">
                              Tanpa koordinat GPS
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <PilgrimChatDrawer
        pilgrimId={profile.id}
        pilgrimSecret={pilgrimSecret}
        pilgrimName={profile.name}
        open={chatOpen}
        onOpenChange={setChatOpen}
        onAcquireLocation={acquireBestLocation}
        currentFloor={floor}
        currentBuilding={building}
        currentGate={gateOrLandmark}
        onUnreadChange={setChatUnread}
      />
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
