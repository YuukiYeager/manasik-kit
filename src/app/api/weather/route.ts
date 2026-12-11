import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";

export const dynamic = "force-dynamic";

function describeWeatherCode(code: number): string {
  if (code === 0) return "Cerah";
  if (code <= 3) return "Cerah Berawan";
  if (code <= 48) return "Berkabut / Berdebu";
  if (code <= 67) return "Hujan Ringan";
  if (code <= 82) return "Hujan Deras";
  return "Berawan / Badai";
}

function getHeatAdvisory(tempC: number): {
  level: "safe" | "caution" | "extreme";
  label: string;
  tip: string;
} {
  if (tempC >= 40) {
    return {
      level: "extreme",
      label: "Panas Ekstrem (Waspada Heatstroke)",
      tip: "Minum air Zamzam/elektrolit tiap 30 menit, wajib pakai payung, hindari keluar siang 11:00–15:30.",
    };
  }
  if (tempC >= 34) {
    return {
      level: "caution",
      label: "Cuaca Panas — Jaga Hidrasi",
      tip: "Bawa botol minum isi ulang, pakai kacamata hitam & semprotan air wajah saat berjalan.",
    };
  }
  return {
    level: "safe",
    label: "Cuaca Nyaman untuk Beribadah",
    tip: "Tetap rutin minum air putih & bawa jaket tipis jika berada di area AC masjid/malam hari.",
  };
}

export async function GET(request: NextRequest) {
  const startedAt = performance.now();
  const lat = Number(request.nextUrl.searchParams.get("lat") ?? "21.4225");
  const lng = Number(request.nextUrl.searchParams.get("lng") ?? "39.8262");

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { error: "Koordinat cuaca tidak valid." },
      { status: 400 }
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 300 },
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = (await res.json()) as {
        current?: {
          temperature_2m?: number;
          apparent_temperature?: number;
          relative_humidity_2m?: number;
          weather_code?: number;
          wind_speed_10m?: number;
        };
      };

      const temp = Math.round(data.current?.temperature_2m ?? 32);
      const feelsLike = Math.round(data.current?.apparent_temperature ?? temp);
      const humidity = Math.round(data.current?.relative_humidity_2m ?? 30);
      const windSpeed = Math.round(data.current?.wind_speed_10m ?? 10);
      const condition = describeWeatherCode(data.current?.weather_code ?? 0);

      metric("weather.fetch", 1, { outcome: "success" });
      return NextResponse.json({
        temp,
        feelsLike,
        humidity,
        windSpeed,
        condition,
        advisory: getHeatAdvisory(temp),
        live: true,
      });
    }
  } catch {
    clearTimeout(timer);
  } finally {
    metric("weather.fetch_duration_ms", performance.now() - startedAt);
  }

  metric("weather.fetch", 1, { outcome: "fallback" });
  return NextResponse.json({
    temp: 33,
    feelsLike: 35,
    humidity: 28,
    windSpeed: 12,
    condition: "Cerah (Estimasi Offline)",
    advisory: getHeatAdvisory(33),
    live: false,
  });
}
