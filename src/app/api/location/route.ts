import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { haversineDistanceMeters } from "@/lib/geo";
import { PRESET_CITIES, inferPrayerMethod } from "@/lib/prayer";

export const dynamic = "force-dynamic";

function guessTimeZoneFromCoords(lat: number, lng: number, countryCode?: string): string {
  const cc = (countryCode || "").toUpperCase();
  if (cc === "SA") return "Asia/Riyadh";
  if (cc === "ID") {
    if (lng >= 125) return "Asia/Jayapura";
    if (lng >= 115) return "Asia/Makassar";
    return "Asia/Jakarta";
  }
  if (cc === "MY" || cc === "SG" || cc === "BN") return "Asia/Singapore";
  if (lat > 15 && lat < 33 && lng > 34 && lng < 56) return "Asia/Riyadh";
  if (lat > -12 && lat < 8 && lng > 94 && lng < 142) {
    if (lng >= 125) return "Asia/Jayapura";
    if (lng >= 115) return "Asia/Makassar";
    return "Asia/Jakarta";
  }
  return "Asia/Riyadh";
}

export async function GET(request: NextRequest) {
  const startedAt = performance.now();

  try {
    const latParam = request.nextUrl.searchParams.get("lat");
    const lngParam = request.nextUrl.searchParams.get("lng");
    const tzParam = request.nextUrl.searchParams.get("tz");

    // 1. Reverse geocode exact GPS coordinates if provided
    if (latParam && lngParam) {
      const lat = Number(latParam);
      const lng = Number(lngParam);

      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        // Fast check against Haramain cities first
        for (const preset of PRESET_CITIES.slice(0, 3)) {
          if (haversineDistanceMeters(lat, lng, preset.lat, preset.lng) <= 35000) {
            metric("location.detect", 1, { outcome: "success", source: "gps_haramain" });
            return NextResponse.json({
              id: "gps",
              name: preset.name,
              subtitle: `Terdeteksi otomatis via GPS • ${preset.subtitle}`,
              countryCode: preset.countryCode,
              lat,
              lng,
              timeZone: preset.timeZone,
              method: preset.method,
              source: "gps",
            });
          }
        }

        // Reverse geocode via free BigDataCloud client API
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        try {
          const revRes = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=id`,
            { signal: controller.signal, cache: "no-store" }
          );
          clearTimeout(timer);

          if (revRes.ok) {
            const data = (await revRes.json()) as {
              city?: string;
              locality?: string;
              principalSubdivision?: string;
              countryName?: string;
              countryCode?: string;
            };
            const cityName =
              data.city || data.locality || data.principalSubdivision || "Lokasi Anda";
            const regionParts = [
              data.principalSubdivision && data.principalSubdivision !== cityName
                ? data.principalSubdivision
                : null,
              data.countryName || null,
            ].filter(Boolean);

            const cc = data.countryCode || "";
            const timeZone = tzParam || guessTimeZoneFromCoords(lat, lng, cc);

            metric("location.detect", 1, { outcome: "success", source: "gps_reverse" });
            return NextResponse.json({
              id: "gps",
              name: cityName,
              subtitle:
                regionParts.length > 0
                  ? `${regionParts.join(" • ")} (Otomatis GPS)`
                  : "Terdeteksi otomatis via GPS",
              countryCode: cc,
              lat,
              lng,
              timeZone,
              method: inferPrayerMethod(cc, lat, lng),
              source: "gps",
            });
          }
        } catch {
          clearTimeout(timer);
        }

        const fallbackTz = tzParam || guessTimeZoneFromCoords(lat, lng);
        metric("location.detect", 1, { outcome: "fallback", source: "gps_coords" });
        return NextResponse.json({
          id: "gps",
          name: "Lokasi GPS Anda",
          subtitle: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          lat,
          lng,
          timeZone: fallbackTz,
          method: inferPrayerMethod(undefined, lat, lng),
          source: "gps",
        });
      }
    }

    // 2. Zero-permission automatic detection from Vercel Edge Geo headers
    const vLat = Number(request.headers.get("x-vercel-ip-latitude"));
    const vLng = Number(request.headers.get("x-vercel-ip-longitude"));
    const vCityRaw = request.headers.get("x-vercel-ip-city");
    const vCountry = request.headers.get("x-vercel-ip-country") || "";
    const vTz = request.headers.get("x-vercel-ip-timezone") || "";

    if (Number.isFinite(vLat) && Number.isFinite(vLng) && (vLat !== 0 || vLng !== 0)) {
      const city = vCityRaw ? decodeURIComponent(vCityRaw) : "Lokasi Anda";
      const tz = vTz || guessTimeZoneFromCoords(vLat, vLng, vCountry);

      metric("location.detect", 1, { outcome: "success", source: "vercel_ip" });
      return NextResponse.json({
        id: "ip-auto",
        name: city,
        subtitle: `${vCountry ? `${vCountry} • ` : ""}Terdeteksi otomatis dari jaringan`,
        countryCode: vCountry,
        lat: vLat,
        lng: vLng,
        timeZone: tz,
        method: inferPrayerMethod(vCountry, vLat, vLng),
        source: "ip",
      });
    }

    // 3. Fallback default (Makkah) when developing locally without Vercel headers
    metric("location.detect", 1, { outcome: "fallback", source: "default" });
    return NextResponse.json({
      ...PRESET_CITIES[0],
      source: "default",
    });
  } finally {
    metric("location.detect_duration_ms", performance.now() - startedAt);
  }
}
