"use client";

import { useCallback, useEffect, useState } from "react";
import { PRESET_CITIES, type DetectedLocation } from "@/lib/prayer";

const STORAGE_KEY = "manasik_auto_location_v1";

export function useAutoLocation() {
  const [location, setLocation] = useState<DetectedLocation>({
    ...PRESET_CITIES[0],
    source: "default",
  });
  const [detecting, setDetecting] = useState<boolean>(true);
  const [statusNote, setStatusNote] = useState<string>(
    "Mendeteksi lokasi Anda secara otomatis..."
  );

  const persist = (loc: DetectedLocation) => {
    setLocation(loc);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
    } catch {
      // ignore
    }
  };

  const detectFromGps = useCallback(async (silent = false) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      if (!silent) {
        setStatusNote("Browser tidak mendukung GPS; menggunakan deteksi jaringan.");
      }
      return false;
    }

    return new Promise<boolean>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const tz =
            Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Riyadh";
          try {
            const res = await fetch(
              `/api/location?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}&tz=${encodeURIComponent(
                tz
              )}`,
              { cache: "no-store" }
            );
            if (res.ok) {
              const data = (await res.json()) as DetectedLocation;
              persist({ ...data, source: "gps" });
              setStatusNote(`Lokasi otomatis terdeteksi via GPS: ${data.name}`);
              resolve(true);
              return;
            }
          } catch {
            // ignore network error
          }
          resolve(false);
        },
        () => {
          if (!silent) {
            setStatusNote(
              "Izin GPS belum aktif — menggunakan lokasi otomatis dari jaringan Anda."
            );
          }
          resolve(false);
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 180000 }
      );
    });
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      // 1. Check session cache for instant render
      try {
        const cached = sessionStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as DetectedLocation;
          if (parsed && Number.isFinite(parsed.lat) && Number.isFinite(parsed.lng)) {
            if (active) {
              setLocation(parsed);
              setStatusNote(
                parsed.source === "gps"
                  ? `Lokasi otomatis (GPS): ${parsed.name}`
                  : `Lokasi otomatis: ${parsed.name}`
              );
              setDetecting(false);
            }
            return;
          }
        }
      } catch {
        // ignore
      }

      // 2. Immediately detect via Vercel Geo / IP (zero permission needed)
      try {
        const res = await fetch("/api/location", { cache: "no-store" });
        if (res.ok && active) {
          const ipLoc = (await res.json()) as DetectedLocation;
          persist(ipLoc);
          setStatusNote(
            ipLoc.source === "ip"
              ? `Lokasi otomatis terdeteksi (${ipLoc.name})`
              : `Lokasi default (${ipLoc.name}) — aktifkan GPS untuk akurasi penuh`
          );
        }
      } catch {
        // ignore
      } finally {
        if (active) setDetecting(false);
      }

      // 3. Silently upgrade to exact GPS if user allows
      if (active) {
        await detectFromGps(true);
      }
    }

    void init();
    return () => {
      active = false;
    };
  }, [detectFromGps]);

  return {
    location,
    setLocation: persist,
    detecting,
    statusNote,
    refreshGps: () => detectFromGps(false),
  };
}
