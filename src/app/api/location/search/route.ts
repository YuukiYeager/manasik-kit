import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { PRESET_CITIES, inferPrayerMethod } from "@/lib/prayer";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const startedAt = performance.now();
  const q = (request.nextUrl.searchParams.get("q") || "").trim();

  if (q.length < 2) {
    return NextResponse.json({
      results: PRESET_CITIES.map((c) => ({ ...c, source: "preset" })),
    });
  }

  // Filter local curated cities first
  const qLower = q.toLowerCase();
  const localMatches = PRESET_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(qLower) ||
      c.subtitle.toLowerCase().includes(qLower)
  ).map((c) => ({ ...c, source: "preset" as const }));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);

  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        q
      )}&count=8&language=id&format=json`,
      { signal: controller.signal, cache: "no-store" }
    );
    clearTimeout(timer);

    if (res.ok) {
      const data = (await res.json()) as {
        results?: {
          id: number;
          name: string;
          admin1?: string;
          country?: string;
          country_code?: string;
          latitude: number;
          longitude: number;
          timezone?: string;
        }[];
      };

      const remoteMatches = (data.results || []).map((r) => {
        const subParts = [r.admin1, r.country].filter(Boolean);
        return {
          id: `geo-${r.id}`,
          name: r.name,
          subtitle: subParts.join(" • ") || r.country_code || "",
          countryCode: r.country_code || "",
          lat: r.latitude,
          lng: r.longitude,
          timeZone: r.timezone || "Asia/Jakarta",
          method: inferPrayerMethod(r.country_code, r.latitude, r.longitude),
          source: "search" as const,
        };
      });

      // Deduplicate by name+countryCode
      const seen = new Set<string>();
      const combined = [...localMatches, ...remoteMatches].filter((item) => {
        const key = `${item.name.toLowerCase()}-${item.countryCode || ""}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      metric("location.search", 1, { outcome: "success" });
      return NextResponse.json({ results: combined.slice(0, 10) });
    }
  } catch {
    clearTimeout(timer);
  } finally {
    metric("location.search_duration_ms", performance.now() - startedAt);
  }

  metric("location.search", 1, { outcome: "fallback" });
  return NextResponse.json({ results: localMatches });
}
