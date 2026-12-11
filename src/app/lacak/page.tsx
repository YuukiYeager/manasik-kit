"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  Camera,
  CheckCircle2,
  ExternalLink,
  Layers,
  LocateFixed,
  MapPin,
  Phone,
  Radio,
  Send,
  ShieldAlert,
} from "lucide-react";
import {
  BUILDING_OPTIONS,
  COMMON_GATES,
  FLOOR_OPTIONS,
  detectZoneAndFloor,
  formatDistance,
  haversineDistanceMeters,
} from "@/lib/geo";
import type { MeetingPoint, PilgrimLocation, PilgrimStatus } from "@/types/tracking";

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
  timestamp: string;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 640;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas tidak tersedia"));
          return;
        }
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
  const [gpsError, setGpsError] = useState<string>("");
  const [building, setBuilding] = useState<string>("Masjidil Haram");
  const [floor, setFloor] = useState<string>("Lantai Dasar / Mataf / Halaman");
  const [gateOrLandmark, setGateOrLandmark] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);

  const [status, setStatus] = useState<PilgrimStatus>("normal");
  const [autoSync, setAutoSync] = useState<boolean>(false);
  const [sending, setSending] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error" | "sos";
    message: string;
  } | null>(null);
  const [meetingPoint, setMeetingPoint] = useState<MeetingPoint | null>(null);
  const [familyWatchOn, setFamilyWatchOn] = useState<boolean>(false);
  const [familyMembers, setFamilyMembers] = useState<PilgrimLocation[]>([]);

  const autoSyncTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load saved profile from localStorage + support QR Code Join URL parameters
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
      if (saved) {
        baseProfile = { ...baseProfile, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }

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
        localStorage.setItem("manasik_pilgrim_profile", JSON.stringify(baseProfile));
        // Also prefill ID Card with group hotel & Muthawwif info
        const prevCard = JSON.parse(localStorage.getItem("manasik_id_card") || "{}");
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
      } catch {
        // ignore
      }
      setFeedback({
        type: "success",
        message: `Berhasil terhubung via QR ke Rombongan ${baseProfile.groupCode}${
          baseProfile.hotel ? ` (${baseProfile.hotel})` : ""
        }! Data Hotel & Muthawwif juga otomatis disimpan ke Kartu ID Digital Anda.`,
      });
    }

    setProfile(baseProfile);

    // Battery API (optional)
    const nav = navigator as Navigator & {
      getBattery?: () => Promise<{ level: number }>;
    };
    if (typeof nav.getBattery === "function") {
      nav
        .getBattery()
        .then((b) => setBatteryLevel(Math.round(b.level * 100)))
        .catch(() => {});
    }

    // Fetch current group meeting point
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
      } catch {
        // ignore
      }
      return next;
    });
  };

  const acquireGps = useCallback((): Promise<GpsReading | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        setGpsError(
          "Perangkat ini tidak mendukung GPS. Gunakan tombol 'Simulasi Posisi Masjidil Haram' untuk uji coba."
        );
        resolve(null);
        return;
      }

      setGpsError("");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const reading: GpsReading = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy ?? null,
            altitude: pos.coords.altitude ?? null,
            altitudeAccuracy: pos.coords.altitudeAccuracy ?? null,
            timestamp: new Date().toLocaleTimeString("id-ID"),
          };
          setGps(reading);
          const detected = detectZoneAndFloor(
            reading.lat,
            reading.lng,
            reading.altitude
          );
          if (detected.nearestZone && detected.distanceToZoneMeters <= detected.nearestZone.radiusMeters) {
            setBuilding(detected.nearestZone.name);
          }
          resolve(reading);
        },
        (err) => {
          setGpsError(
            `GPS tidak dapat diambil (${err.message}). Pastikan izin lokasi aktif, atau pakai tombol Simulasi Makkah untuk uji coba.`
          );
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 }
      );
    });
  }, []);

  const useSimulatedMakkahGps = () => {
    const reading: GpsReading = {
      lat: 21.4227 + (Math.random() - 0.5) * 0.0014,
      lng: 39.8263 + (Math.random() - 0.5) * 0.0014,
      accuracy: 9,
      altitude: 304.2,
      altitudeAccuracy: 5,
      timestamp: new Date().toLocaleTimeString("id-ID"),
    };
    setGps(reading);
    setBuilding("Masjidil Haram");
    setFloor("Lantai 2");
    setGpsError("");
    setFeedback({
      type: "success",
      message:
        "GPS simulasi di sekitar Masjidil Haram (elevasi 304m / estimasi Lantai 2) siap dikirim.",
    });
  };

  const sendLocation = useCallback(
    async (targetStatus: PilgrimStatus) => {
      if (!profile.name.trim()) {
        setFeedback({
          type: "error",
          message: "Mohon isi Nama Jamaah terlebih dahulu agar Admin mengenali Anda.",
        });
        return;
      }

      setSending(true);
      try {
        let reading = gps;
        if (!reading) {
          reading = await acquireGps();
        }
        if (!reading) {
          setSending(false);
          return;
        }

        const res = await fetch("/api/tracking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: profile.id || undefined,
            name: profile.name,
            groupCode: profile.groupCode || "KLOTER-12",
            kloter: profile.kloter,
            phone: profile.phone,
            hotel: profile.hotel,
            lat: reading.lat,
            lng: reading.lng,
            accuracy: reading.accuracy,
            altitude: reading.altitude,
            altitudeAccuracy: reading.altitudeAccuracy,
            building,
            manualFloor: floor,
            gateOrLandmark,
            note,
            photoDataUrl,
            batteryLevel,
            status: targetStatus,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Gagal mengirim lokasi.");
        }

        setStatus(targetStatus);
        if (targetStatus === "sos") {
          if (typeof navigator !== "undefined" && "vibrate" in navigator) {
            navigator.vibrate([200, 100, 200]);
          }
          setFeedback({
            type: "sos",
            message:
              "SINYAL SOS TERKIRIM KE ADMIN! Tetap tenang di posisi Anda sekarang. Admin sudah menerima titik GPS, gedung, lantai, dan patokan pintu Anda.",
          });
        } else {
          setFeedback({
            type: "success",
            message: `Lokasi Anda (${building} — ${floor}) berhasil diperbarui pukul ${new Date().toLocaleTimeString("id-ID")}.`,
          });
        }
      } catch (err) {
        setFeedback({
          type: "error",
          message:
            err instanceof Error ? err.message : "Gagal mengirim lokasi ke server.",
        });
      } finally {
        setSending(false);
      }
    },
    [
      acquireGps,
      batteryLevel,
      building,
      floor,
      gateOrLandmark,
      gps,
      note,
      photoDataUrl,
      profile,
    ]
  );

  // Auto-sync interval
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

  // Family Pairing live watch (monitor parents/spouse in same groupCode without Admin PIN)
  useEffect(() => {
    if (!familyWatchOn || !profile.groupCode.trim()) return;
    let active = true;
    const loadFamily = async () => {
      try {
        const res = await fetch(
          `/api/tracking?groupCode=${encodeURIComponent(profile.groupCode.trim())}`,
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

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      setPhotoDataUrl(compressed);
    } catch {
      setFeedback({
        type: "error",
        message: "Gagal memproses foto. Coba ambil foto lain.",
      });
    }
  };

  const detectedPreview = gps
    ? detectZoneAndFloor(gps.lat, gps.lng, gps.altitude)
    : null;

  const distanceToMeeting =
    gps && meetingPoint
      ? haversineDistanceMeters(gps.lat, gps.lng, meetingPoint.lat, meetingPoint.lng)
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
            <Radio className="w-6 h-6 text-red-600" />
            Pelacakan Jamaah &amp; Tombol SOS
          </h1>
          <p className="text-sm text-[#52635c]">
            Kirim posisi GPS, gedung, lantai, dan foto sekitar langsung ke
            Dashboard Admin / Muthawwif.
          </p>
        </div>

        <Link
          href="/admin"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#e5e0d5] hover:border-[#0b4f3a] text-sm font-semibold text-[#0b4f3a]"
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Buka Dashboard Admin</span>
        </Link>
      </div>

      {/* BIG EMERGENCY SOS BUTTON */}
      <div
        className={`rounded-3xl p-6 text-white shadow-lg transition-colors ${
          status === "sos"
            ? "bg-red-700 border-2 border-red-300"
            : "bg-gradient-to-r from-red-600 to-rose-700"
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
              <AlertTriangle className="w-3.5 h-3.5" />
              Bantuan Darurat Jamaah Tersesat
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              {status === "sos"
                ? "STATUS SOS AKTIF — ADMIN SEDANG MELACAK ANDA"
                : "Terpisah dari Rombongan atau Tersesat?"}
            </h2>
            <p className="text-sm text-red-100">
              Tekan tombol SOS merah di samping. Lokasi GPS, estimasi ketinggian
              lantai, gedung, dan nomor pintu Anda langsung muncul di peta Admin.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <button
              type="button"
              disabled={sending}
              onClick={() => sendLocation("sos")}
              className="px-6 py-4 rounded-2xl bg-white text-red-700 hover:bg-red-50 font-extrabold text-base shadow-md flex items-center justify-center gap-2.5 sos-pulse cursor-pointer disabled:opacity-60"
            >
              <AlertTriangle className="w-5 h-5" />
              <span>{sending ? "Mengirim..." : "KIRIM SOS TERSESAT"}</span>
            </button>

            {status === "sos" ? (
              <button
                type="button"
                disabled={sending}
                onClick={() => sendLocation("normal")}
                className="px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
              >
                Saya Sudah Aman
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {feedback ? (
        <div
          className={`rounded-2xl p-4 border text-sm font-semibold flex items-start gap-2.5 ${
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

      {/* Meeting Point Banner from Admin */}
      {meetingPoint ? (
        <div className="bg-blue-50/80 border border-blue-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase text-blue-800">
              ★ Titik Kumpul Rombongan ({meetingPoint.groupCode})
            </span>
            <h3 className="font-bold text-base text-blue-950">
              {meetingPoint.title} — {meetingPoint.gateOrLandmark}
            </h3>
            <p className="text-xs sm:text-sm text-blue-900">
              {meetingPoint.building} • {meetingPoint.floor}
              {distanceToMeeting !== null
                ? ` • Jarak ± ${formatDistance(distanceToMeeting)} dari Anda`
                : ""}
            </p>
            {meetingPoint.description ? (
              <p className="text-xs text-blue-800/90">
                {meetingPoint.description}
              </p>
            ) : null}
          </div>

          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${meetingPoint.lat},${meetingPoint.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 shrink-0"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Arahkan ke Titik Kumpul</span>
          </a>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Step 1: Identitas Jamaah */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-4">
            <h2 className="font-bold text-base text-[#17231e]">
              1. Identitas Jamaah (Tersimpan Otomatis)
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#52635c] mb-1">
                  Nama Lengkap Jamaah *
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => updateProfileField("name", e.target.value)}
                  placeholder="Contoh: H. Abdullah / Hj. Aminah"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm focus:outline-none focus:border-[#0b4f3a]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#52635c] mb-1">
                    Kode Rombongan *
                  </label>
                  <input
                    type="text"
                    value={profile.groupCode}
                    onChange={(e) =>
                      updateProfileField("groupCode", e.target.value.toUpperCase())
                    }
                    placeholder="KLOTER-12"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm font-mono uppercase focus:outline-none focus:border-[#0b4f3a]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#52635c] mb-1">
                    Kloter / No. Kamar
                  </label>
                  <input
                    type="text"
                    value={profile.kloter}
                    onChange={(e) => updateProfileField("kloter", e.target.value)}
                    placeholder="Kamar 804"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm focus:outline-none focus:border-[#0b4f3a]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#52635c] mb-1">
                  No. WhatsApp / HP Jamaah
                </label>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => updateProfileField("phone", e.target.value)}
                  placeholder="62812xxxxxxx"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm focus:outline-none focus:border-[#0b4f3a]"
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
                  placeholder="Contoh: Pullman Zamzam Makkah"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm focus:outline-none focus:border-[#0b4f3a]"
                />
              </div>
            </div>
          </div>

          {/* GPS Reading Card */}
          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <LocateFixed className="w-4 h-4 text-[#0b4f3a]" />
                2. Sinyal GPS &amp; Elevasi
              </h2>
              {batteryLevel !== null ? (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#faf8f3] border border-[#e5e0d5]">
                  Baterai {batteryLevel}%
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void acquireGps()}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#0b4f3a] text-white text-sm font-semibold hover:bg-[#0f6b4e] cursor-pointer"
              >
                <LocateFixed className="w-4 h-4" />
                Ambil GPS Sekarang
              </button>
              <button
                type="button"
                onClick={useSimulatedMakkahGps}
                className="px-3.5 py-2.5 rounded-xl bg-[#f6ecd2] text-[#7a5811] text-xs font-bold hover:bg-[#efe0b8] cursor-pointer"
              >
                Simulasi Makkah
              </button>
            </div>

            {gpsError ? (
              <p className="text-xs text-red-700 bg-red-50 p-3 rounded-xl border border-red-200">
                {gpsError}
              </p>
            ) : null}

            {gps ? (
              <div className="bg-[#faf8f3] border border-[#e5e0d5] rounded-xl p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#52635c]">Koordinat GPS</span>
                  <span className="font-mono font-bold">
                    {gps.lat.toFixed(5)}, {gps.lng.toFixed(5)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52635c]">Akurasi / Elevasi</span>
                  <span className="font-mono font-semibold">
                    {gps.accuracy ? `±${Math.round(gps.accuracy)}m` : "-"} •{" "}
                    {gps.altitude !== null
                      ? `${Math.round(gps.altitude)}m mdpl`
                      : "Elevasi tidak tersedia"}
                  </span>
                </div>
                {detectedPreview ? (
                  <>
                    <div className="flex justify-between">
                      <span className="text-[#52635c]">Deteksi Area</span>
                      <span className="font-semibold text-[#0b4f3a] text-right">
                        {detectedPreview.zoneName}
                      </span>
                    </div>
                    {detectedPreview.estimatedFloor ? (
                      <div className="flex justify-between">
                        <span className="text-[#52635c]">Estimasi Altitude</span>
                        <span className="font-semibold text-[#8a6518] text-right">
                          {detectedPreview.estimatedFloor}
                        </span>
                      </div>
                    ) : null}
                  </>
                ) : null}
              </div>
            ) : (
              <p className="text-xs text-[#52635c]">
                Belum ada titik GPS. Tekan tombol di atas untuk membaca koordinat
                &amp; ketinggian (lantai) dari sensor HP.
              </p>
            )}
          </div>
        </div>

        {/* Step 3: Gedung, Lantai, Pintu & Foto */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-5">
          <div>
            <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#0b4f3a]" />
              3. Konfirmasi Gedung, Lantai &amp; Pintu Terdekat
            </h2>
            <p className="text-xs text-[#52635c] mt-0.5">
              Di dalam gedung bertingkat seperti Masjidil Haram atau Hotel, GPS
              altitude saja bisa meleset ±10m. Pilih lantai &amp; nomor pintu di
              bawah agar Admin tahu posisi persis Anda!
            </p>
          </div>

          {/* Gedung */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#52635c] flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#0b4f3a]" />
              Gedung / Lokasi Saat Ini
            </label>
            <div className="flex flex-wrap gap-2">
              {BUILDING_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setBuilding(opt)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    building === opt
                      ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                      : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5] hover:border-[#0b4f3a]/50"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Lantai */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#52635c] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#0b4f3a]" />
              Sedang di Lantai Mana?
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {FLOOR_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFloor(opt.value)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-bold border text-center transition-colors cursor-pointer ${
                    floor === opt.value
                      ? "bg-[#c89b3c] text-white border-[#c89b3c] shadow-xs"
                      : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5] hover:border-[#c89b3c]"
                  }`}
                >
                  {opt.short}
                </button>
              ))}
            </div>
          </div>

          {/* Nomor Pintu / Patokan */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#52635c] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#0b4f3a]" />
              Nomor Pintu / Patokan Terdekat
            </label>
            <input
              type="text"
              value={gateOrLandmark}
              onChange={(e) => setGateOrLandmark(e.target.value)}
              placeholder="Contoh: Pintu King Fahd 79, Dekat Eskalator Marwah, Lobi Tower B"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm focus:outline-none focus:border-[#0b4f3a]"
            />
            <div className="flex flex-wrap gap-1.5">
              {COMMON_GATES.slice(0, 6).map((gate) => (
                <button
                  key={gate}
                  type="button"
                  onClick={() => setGateOrLandmark(gate)}
                  className="px-2.5 py-1 rounded-lg bg-[#faf8f3] border border-[#e5e0d5] text-[11px] font-medium text-[#52635c] hover:border-[#0b4f3a] hover:text-[#0b4f3a] cursor-pointer"
                >
                  {gate}
                </button>
              ))}
            </div>
          </div>

          {/* Catatan + Foto Sekitar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#52635c] mb-1">
                Catatan Tambahan (Opsional)
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Saya duduk di dekat tempat minum Zamzam, pakai baju koko putih."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm focus:outline-none focus:border-[#0b4f3a]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#52635c] mb-1">
                Foto Papan Nomor Pintu / Sekitar
              </label>
              <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-[#d8d2c5] rounded-xl p-3 bg-[#faf8f3] hover:border-[#0b4f3a] cursor-pointer min-h-[92px]">
                <Camera className="w-5 h-5 text-[#0b4f3a]" />
                <span className="text-xs font-semibold text-[#17231e] text-center">
                  {photoDataUrl
                    ? "Foto Siap Dikirim (Ketuk untuk Ganti)"
                    : "Ambil / Pilih Foto Sekitar"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              {photoDataUrl ? (
                <div className="mt-2 flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoDataUrl}
                    alt="Preview lokasi"
                    className="w-16 h-12 object-cover rounded-lg border border-[#e5e0d5]"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl(null)}
                    className="text-xs font-semibold text-red-600 underline cursor-pointer"
                  >
                    Hapus foto
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {/* Submit & Auto-Sync Controls */}
          <div className="pt-2 border-t border-[#f0ece3] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#17231e] cursor-pointer">
              <input
                type="checkbox"
                checked={autoSync}
                onChange={(e) => setAutoSync(e.target.checked)}
                className="w-4 h-4 accent-[#0b4f3a]"
              />
              <span>Auto-kirim lokasi tiap 15 detik</span>
            </label>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={sending}
                onClick={() => sendLocation("normal")}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{sending ? "Mengirim..." : "Kirim Lokasi Aman"}</span>
              </button>

              <a
                href="tel:911"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-sm font-bold text-[#17231e]"
              >
                <Phone className="w-4 h-4 text-red-600" />
                <span>911 Saudi</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Mode Pairing Keluarga / Pantau Orang Tua & Pasangan */}
      <section className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-bold text-base text-[#17231e]">
              Mode Pairing Keluarga (Pantau Orang Tua / Pasangan)
            </h2>
            <p className="text-xs text-[#52635c]">
              Pantau lokasi, gedung &amp; lantai anggota keluarga/rombongan yang
              memakai Kode Rombongan sama (
              <strong className="font-mono">{profile.groupCode || "KLOTER-12"}</strong>
              ) tanpa perlu PIN Admin — sangat berguna saat terpisah area sholat
              pria &amp; wanita.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFamilyWatchOn((v) => !v)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
              familyWatchOn
                ? "bg-[#0b4f3a] text-white"
                : "bg-[#f6ecd2] text-[#7a5811]"
            }`}
          >
            {familyWatchOn
              ? "Mode Pantau Keluarga: AKTIF"
              : "Aktifkan Pantau Keluarga"}
          </button>
        </div>

        {familyWatchOn ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {familyMembers.length === 0 ? (
              <p className="text-xs text-[#52635c] col-span-full">
                Belum ada anggota lain dengan kode{" "}
                <strong>{profile.groupCode}</strong>.
              </p>
            ) : (
              familyMembers.map((m) => {
                const dist = gps
                  ? haversineDistanceMeters(gps.lat, gps.lng, m.lat, m.lng)
                  : null;
                return (
                  <div
                    key={m.id}
                    className={`rounded-xl border p-3.5 space-y-1.5 ${
                      m.status === "sos"
                        ? "bg-red-50 border-red-300"
                        : "bg-[#faf8f3] border-[#e5e0d5]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-[#17231e]">
                        {m.name}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                          m.status === "sos"
                            ? "bg-red-600 text-white"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {m.status === "sos" ? "SOS" : "Aman"}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#0b4f3a]">
                      {m.building} • {m.floor}
                    </p>
                    {m.gateOrLandmark ? (
                      <p className="text-[11px] text-[#52635c]">
                        Patokan: {m.gateOrLandmark}
                      </p>
                    ) : null}
                    {dist !== null ? (
                      <p className="text-[11px] font-bold text-[#8a6518]">
                        Jarak dari Anda: ± {formatDistance(dist)}
                      </p>
                    ) : null}
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#0b4f3a] underline pt-1"
                    >
                      <ExternalLink className="w-3 h-3" /> Rute ke Posisi Ini
                    </a>
                  </div>
                );
              })
            )}
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default function LacakPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-[#52635c]">
          Memuat halaman pelacakan jamaah...
        </div>
      }
    >
      <LacakContent />
    </Suspense>
  );
}
