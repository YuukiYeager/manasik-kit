"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Compass, LocateFixed, RotateCw } from "lucide-react";
import { PRESET_CITIES, computeQiblaInfo } from "@/lib/prayer";
import { useAutoLocation } from "@/lib/useAutoLocation";

interface DeviceOrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

export default function KiblatPage() {
  const { location: autoLoc } = useAutoLocation();
  const [coords, setCoords] = useState<{ lat: number; lng: number; label: string }>({
    lat: PRESET_CITIES[3].lat,
    lng: PRESET_CITIES[3].lng,
    label: "Mendeteksi lokasi otomatis...",
  });
  const [manualOverride, setManualOverride] = useState<boolean>(false);

  useEffect(() => {
    if (!manualOverride) {
      setCoords({
        lat: autoLoc.lat,
        lng: autoLoc.lng,
        label: `${autoLoc.name} (Otomatis)`,
      });
    }
  }, [autoLoc.lat, autoLoc.lng, autoLoc.name, manualOverride]);
  const [heading, setHeading] = useState<number>(0);
  const [sensorActive, setSensorActive] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Tekan 'Gunakan GPS Saya' & 'Aktifkan Kompas' saat memakai HP."
  );

  const qibla = computeQiblaInfo(coords.lat, coords.lng);

  // Relative angle from phone's top edge to Ka'bah
  const relativeAngle = (qibla.bearing - heading + 360) % 360;
  const shortestDiff =
    relativeAngle > 180 ? relativeAngle - 360 : relativeAngle;
  const isAligned = Math.abs(shortestDiff) <= 5;

  useEffect(() => {
    if (!sensorActive) return;

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const ev = event as DeviceOrientationEventWithWebkit;
      let compassHeading: number | null = null;
      if (typeof ev.webkitCompassHeading === "number") {
        compassHeading = ev.webkitCompassHeading;
      } else if (typeof event.alpha === "number") {
        compassHeading = (360 - event.alpha) % 360;
      }
      if (compassHeading !== null && Number.isFinite(compassHeading)) {
        setHeading(Math.round(compassHeading));
      }
    };

    window.addEventListener("deviceorientationabsolute", handleOrientation, true);
    window.addEventListener("deviceorientation", handleOrientation, true);
    return () => {
      window.removeEventListener(
        "deviceorientationabsolute",
        handleOrientation,
        true
      );
      window.removeEventListener("deviceorientation", handleOrientation, true);
    };
  }, [sensorActive]);

  const enableCompass = async () => {
    const devOrient = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };
    if (typeof devOrient?.requestPermission === "function") {
      try {
        const res = await devOrient.requestPermission();
        if (res === "granted") {
          setSensorActive(true);
          setStatusMessage(
            "Sensor kompas aktif! Pegang HP mendatar dan putar hingga panah mengarah ke atas."
          );
        } else {
          setStatusMessage("Izin sensor kompas ditolak.");
        }
      } catch {
        setStatusMessage("Gagal meminta izin kompas pada perangkat ini.");
      }
    } else {
      setSensorActive(true);
      setStatusMessage(
        "Sensor kompas diaktifkan. Jika membuka di laptop/PC, gunakan slider kalibrasi manual di bawah."
      );
    }
  };

  const fetchGps = () => {
    if (!navigator.geolocation) {
      setStatusMessage("Browser tidak mendukung GPS.");
      return;
    }
    setStatusMessage("Mengambil koordinat GPS Anda...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: `GPS Anda (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`,
        });
        setStatusMessage("Koordinat GPS berhasil diperbarui!");
      },
      () => {
        setStatusMessage(
          "Tidak bisa mengambil GPS. Anda tetap bisa memilih kota preset di bawah."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
            <Compass className="w-6 h-6 text-[#0b4f3a]" />
            Kompas Arah Kiblat
          </h1>
          <p className="text-sm text-[#52635c]">
            Menghitung arah presisi ke Ka&apos;bah (21.4225° N, 39.8262° E).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchGps}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b4f3a] text-white text-sm font-semibold hover:bg-[#0f6b4e] cursor-pointer"
          >
            <LocateFixed className="w-4 h-4" />
            Ambil GPS
          </button>
          <button
            type="button"
            onClick={enableCompass}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#c89b3c] text-white text-sm font-semibold hover:bg-[#b5892f] cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
            {sensorActive ? "Kompas Aktif" : "Aktifkan Sensor Kompas"}
          </button>
        </div>
      </div>

      {/* Preset city buttons */}
      <div className="flex flex-wrap gap-2">
        {PRESET_CITIES.map((city) => (
          <button
            key={city.id}
            type="button"
            onClick={() => {
              setManualOverride(true);
              setCoords({ lat: city.lat, lng: city.lng, label: city.name });
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              coords.label === city.name
                ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                : "bg-white text-[#17231e] border-[#e5e0d5]"
            }`}
          >
            {city.name}
          </button>
        ))}
      </div>

      <p className="text-xs text-[#52635c] bg-white border border-[#e5e0d5] px-4 py-2.5 rounded-xl">
        {statusMessage}
      </p>

      {/* Main Compass Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#e5e0d5] p-6 sm:p-8 flex flex-col items-center justify-center shadow-xs">
          {/* Status alignment badge */}
          <div
            className={`mb-5 px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-colors ${
              isAligned
                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                : "bg-[#faf8f3] text-[#52635c] border border-[#e5e0d5]"
            }`}
          >
            {isAligned ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Tepat Menghadap Arah Kiblat!</span>
              </>
            ) : (
              <span>
                Putar HP{" "}
                <strong>
                  {Math.abs(Math.round(shortestDiff))}° ke{" "}
                  {shortestDiff > 0 ? "Kanan" : "Kiri"}
                </strong>
              </span>
            )}
          </div>

          {/* Interactive Compass Dial */}
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
            {/* Fixed top indicator */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
              <div
                className={`w-3.5 h-3.5 rotate-45 ${
                  isAligned ? "bg-emerald-600" : "bg-[#c89b3c]"
                }`}
              />
            </div>

            {/* Rotating Dial (North = 0 rotated by -heading) */}
            <div
              className="w-full h-full rounded-full border-4 border-[#0b4f3a]/20 bg-[#faf8f3] relative shadow-inner transition-transform duration-150 ease-out"
              style={{ transform: `rotate(${-heading}deg)` }}
            >
              <span className="absolute top-3 left-1/2 -translate-x-1/2 text-sm font-extrabold text-red-600">
                U
              </span>
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-sm font-bold text-[#52635c]">
                S
              </span>
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#52635c]">
                T
              </span>
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#52635c]">
                B
              </span>

              {/* Ka'bah Direction Pointer */}
              <div
                className="absolute inset-0 flex items-start justify-center"
                style={{ transform: `rotate(${qibla.bearing}deg)` }}
              >
                <div className="flex flex-col items-center mt-8">
                  <div className="w-10 h-10 rounded-xl bg-[#17231e] border-2 border-[#e5c774] flex items-center justify-center shadow-md">
                    <div className="w-6 h-1 bg-[#e5c774] -mt-2" />
                  </div>
                  <div className="w-1.5 h-20 bg-gradient-to-b from-[#0b4f3a] to-transparent rounded-full mt-1" />
                </div>
              </div>
            </div>

            {/* Center hub */}
            <div className="absolute w-16 h-16 rounded-full bg-[#0b4f3a] text-white flex flex-col items-center justify-center shadow-md border-2 border-[#e5c774]">
              <span className="text-xs font-mono font-bold">
                {qibla.bearing}°
              </span>
              <span className="text-[10px] text-[#e5c774]">Kiblat</span>
            </div>
          </div>

          {/* Manual calibration / desktop preview slider */}
          <div className="w-full max-w-xs mt-6 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#52635c]">
              <span>Arah Hadap HP (Manual / Simulasi)</span>
              <span className="font-mono font-bold">{heading}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={359}
              value={heading}
              onChange={(e) => {
                setSensorActive(false);
                setHeading(Number(e.target.value));
              }}
              className="w-full accent-[#0b4f3a]"
            />
          </div>
        </div>

        {/* Side Info Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
            <h2 className="font-bold text-base text-[#17231e]">
              Informasi Arah Kiblat
            </h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between py-2 border-b border-[#f0ece3]">
                <span className="text-[#52635c]">Lokasi Saat Ini</span>
                <span className="font-semibold text-right">{coords.label}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#f0ece3]">
                <span className="text-[#52635c]">Sudut Kiblat (dari Utara)</span>
                <span className="font-bold text-[#0b4f3a] font-mono">
                  {qibla.bearing}° ({qibla.cardinal})
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#f0ece3]">
                <span className="text-[#52635c]">Jarak ke Ka&apos;bah</span>
                <span className="font-semibold">
                  {qibla.distanceKm.toLocaleString("id-ID")} km
                </span>
              </div>
            </div>
          </div>

          <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-5 space-y-2 text-xs sm:text-sm text-emerald-950">
            <h3 className="font-bold">Tips Kalibrasi Kompas Akurat</h3>
            <ul className="list-disc pl-4 space-y-1.5 text-emerald-900">
              <li>
                Jauhkan HP dari benda logam berat, magnet casing, atau speaker.
              </li>
              <li>
                Gerakkan HP membentuk angka <strong>8</strong> beberapa kali
                untuk mengkalibrasi sensor magnetometer.
              </li>
              <li>
                Jika berada di dalam Masjidil Haram, arah kiblat langsung
                menghadap bangunan Ka&apos;bah.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
