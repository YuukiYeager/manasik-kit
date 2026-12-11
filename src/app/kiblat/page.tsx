"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Compass,
  Globe2,
  LocateFixed,
  RefreshCw,
  RotateCw,
} from "lucide-react";
import { computeQiblaInfo } from "@/lib/prayer";
import { useAutoLocation } from "@/lib/useAutoLocation";
import HubSubNav from "@/components/HubSubNav";

interface DeviceOrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

export default function KiblatPage() {
  const { location, detecting, statusNote, refreshGps } = useAutoLocation();
  const [refreshingGps, setRefreshingGps] = useState(false);
  const [heading, setHeading] = useState<number>(0);
  const [sensorActive, setSensorActive] = useState<boolean>(false);
  const [compassNote, setCompassNote] = useState<string>(
    "Ketuk 'Aktifkan Sensor Kompas' di HP, lalu putar badan sampai tanda Ka'bah tepat di atas."
  );

  const qibla = computeQiblaInfo(location.lat, location.lng);

  const relativeAngle = (qibla.bearing - heading + 360) % 360;
  const shortestDiff =
    relativeAngle > 180 ? relativeAngle - 360 : relativeAngle;
  const isAligned = Math.abs(shortestDiff) <= 5;

  useEffect(() => {
    if (!sensorActive) return;

    let gotAbsoluteEvent = false;

    const handleAbsolute = (event: DeviceOrientationEvent) => {
      if (typeof event.alpha === "number" && Number.isFinite(event.alpha)) {
        gotAbsoluteEvent = true;
        setHeading(Math.round((360 - event.alpha) % 360));
      }
    };

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const ev = event as DeviceOrientationEventWithWebkit;
      if (
        typeof ev.webkitCompassHeading === "number" &&
        Number.isFinite(ev.webkitCompassHeading)
      ) {
        setHeading(Math.round(ev.webkitCompassHeading));
        return;
      }
      // Avoid jitter on Android when deviceorientationabsolute already supplies true north
      if (gotAbsoluteEvent) return;
      if (
        event.absolute &&
        typeof event.alpha === "number" &&
        Number.isFinite(event.alpha)
      ) {
        setHeading(Math.round((360 - event.alpha) % 360));
      }
    };

    window.addEventListener("deviceorientationabsolute", handleAbsolute, true);
    window.addEventListener("deviceorientation", handleOrientation, true);
    return () => {
      window.removeEventListener(
        "deviceorientationabsolute",
        handleAbsolute,
        true
      );
      window.removeEventListener("deviceorientation", handleOrientation, true);
    };
  }, [sensorActive]);

  const enableCompass = async () => {
    if (typeof window === "undefined" || typeof DeviceOrientationEvent === "undefined") {
      setCompassNote(
        "Perangkat ini tidak memiliki sensor kompas. Gunakan slider manual di bawah untuk mencocokkan arah utara."
      );
      return;
    }
    const devOrient = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };
    if (typeof devOrient?.requestPermission === "function") {
      try {
        const res = await devOrient.requestPermission();
        if (res === "granted") {
          setSensorActive(true);
          setCompassNote(
            "Sensor kompas aktif! Pegang HP mendatar dan putar hingga ikon Ka'bah lurus ke atas."
          );
        } else {
          setCompassNote("Izin sensor kompas ditolak.");
        }
      } catch {
        setCompassNote("Gagal meminta izin kompas pada perangkat ini.");
      }
    } else {
      setSensorActive(true);
      setCompassNote(
        "Sensor kompas aktif. Jika membuka di PC/laptop, gunakan slider kalibrasi manual di bawah."
      );
    }
  };

  const handleRefreshGps = async () => {
    setRefreshingGps(true);
    await refreshGps();
    setRefreshingGps(false);
  };

  return (
    <div className="space-y-5">
      <HubSubNav group="sholat" />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
            <Compass className="w-6 h-6 text-[#0b4f3a]" />
            Kompas Kiblat Otomatis
          </h1>
          <p className="text-sm text-[#52635c]">
            Arah Ka&apos;bah otomatis menyesuaikan lokasi Anda saat ini tanpa
            perlu memilih kota.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleRefreshGps()}
            disabled={refreshingGps}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0b4f3a] text-white text-xs sm:text-sm font-bold hover:bg-[#0f6b4e] cursor-pointer disabled:opacity-60"
          >
            {refreshingGps ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <LocateFixed className="w-4 h-4" />
            )}
            <span>Akurkan GPS</span>
          </button>

          <button
            type="button"
            onClick={enableCompass}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#c89b3c] text-white text-xs sm:text-sm font-bold hover:bg-[#b5892f] cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
            <span>{sensorActive ? "Kompas Aktif" : "Aktifkan Kompas"}</span>
          </button>

          <Link
            href="/cek-daerah"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#e5e0d5] hover:border-[#0b4f3a] text-[#0b4f3a] text-xs sm:text-sm font-bold"
          >
            <Globe2 className="w-4 h-4" />
            <span>Cek Daerah Lain</span>
          </Link>
        </div>
      </div>

      {/* Auto Location Status Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50/80 border border-emerald-200 px-4 py-2.5 rounded-xl text-xs">
        <span className="font-semibold text-emerald-950 flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              detecting ? "bg-amber-500 animate-pulse" : "bg-emerald-600"
            }`}
          />
          {statusNote}
        </span>
        <span className="font-mono font-bold text-emerald-900">
          {qibla.bearing}° {qibla.cardinal} •{" "}
          {qibla.distanceKm.toLocaleString("id-ID")} km
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#e5e0d5] p-6 sm:p-8 flex flex-col items-center justify-center shadow-xs">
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

          <div className="relative w-68 h-68 sm:w-80 sm:h-80 flex items-center justify-center">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
              <div
                className={`w-3.5 h-3.5 rotate-45 ${
                  isAligned ? "bg-emerald-600" : "bg-[#c89b3c]"
                }`}
              />
            </div>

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

            <div className="absolute w-16 h-16 rounded-full bg-[#0b4f3a] text-white flex flex-col items-center justify-center shadow-md border-2 border-[#e5c774]">
              <span className="text-xs font-mono font-bold">
                {qibla.bearing}°
              </span>
              <span className="text-[10px] text-[#e5c774]">Kiblat</span>
            </div>
          </div>

          <div className="w-full max-w-xs mt-6 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#52635c]">
              <span>Arah Hadap HP (Simulasi Manual)</span>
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

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
            <h2 className="font-bold text-base text-[#17231e]">
              Detail Lokasi &amp; Kiblat Anda
            </h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-2 py-2 border-b border-[#f0ece3]">
                <span className="text-[#52635c]">Lokasi Otomatis</span>
                <span className="font-bold text-right">{location.name}</span>
              </div>
              <div className="flex justify-between gap-2 py-2 border-b border-[#f0ece3]">
                <span className="text-[#52635c]">Sudut Kiblat</span>
                <span className="font-bold text-[#0b4f3a] font-mono">
                  {qibla.bearing}° ({qibla.cardinal})
                </span>
              </div>
              <div className="flex justify-between gap-2 py-2">
                <span className="text-[#52635c]">Jarak ke Ka&apos;bah</span>
                <span className="font-semibold">
                  {qibla.distanceKm.toLocaleString("id-ID")} km
                </span>
              </div>
            </div>
          </div>

          <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-4 text-xs sm:text-sm text-emerald-950 space-y-1.5">
            <p className="font-bold">Cara Pakai &amp; Kalibrasi</p>
            <p>{compassNote}</p>
            <p className="text-xs text-emerald-900">
              Gerakkan HP membentuk angka <strong>8</strong> dan jauhkan dari
              casing bermagnet untuk akurasi maksimal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
