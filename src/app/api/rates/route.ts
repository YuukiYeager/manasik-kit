import { NextResponse } from "next/server";
import { metric } from "@vercel/functions";

export const dynamic = "force-dynamic";

const DEFAULT_RATES: Record<string, number> = {
  SAR: 4300,
  TRY: 480,
  EGP: 330,
  AED: 4400,
  JOD: 22800,
  USD: 16200,
};

const TARGET_CODES = ["SAR", "TRY", "EGP", "AED", "JOD", "USD"] as const;

async function fetchGoogleFinanceSar(): Promise<number | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch("https://www.google.com/finance/quote/SAR-IDR", {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Accept: "text/html",
      },
      next: { revalidate: 1800 },
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const html = await res.text();
    const match = html.match(/data-last-price="([0-9.]+)"/);
    if (match?.[1]) {
      const price = Number(match[1]);
      if (Number.isFinite(price) && price > 1000 && price < 20000) {
        return Math.round(price);
      }
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchFromErApi(): Promise<{
  rates: Record<string, number>;
  updatedAt: string;
} | null> {
  try {
    // Query USD base so IDR (~16,000+) & SAR (3.75) stay full precision with zero tiny-decimal rounding loss
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      next: { revalidate: 1800 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      result?: string;
      time_last_update_utc?: string;
      rates?: Record<string, number>;
    };
    const usdToIdr = data.rates?.IDR;
    if (data.result !== "success" || !data.rates || !usdToIdr || usdToIdr <= 0) {
      return null;
    }
    const out: Record<string, number> = { ...DEFAULT_RATES };
    for (const code of TARGET_CODES) {
      const perUsd = code === "USD" ? 1 : data.rates[code];
      if (typeof perUsd === "number" && perUsd > 0) {
        out[code] = Math.round(usdToIdr / perUsd);
      }
    }
    return {
      rates: out,
      updatedAt: data.time_last_update_utc || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function fetchFromCurrencyApi(): Promise<Record<string, number> | null> {
  try {
    const res = await fetch(
      "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json",
      { next: { revalidate: 1800 } }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { usd?: Record<string, number> };
    const usdToIdr = data.usd?.idr;
    if (!data.usd || !usdToIdr || usdToIdr <= 0) return null;
    const out: Record<string, number> = { ...DEFAULT_RATES };
    for (const code of TARGET_CODES) {
      const perUsd = code === "USD" ? 1 : data.usd[code.toLowerCase()];
      if (typeof perUsd === "number" && perUsd > 0) {
        out[code] = Math.round(usdToIdr / perUsd);
      }
    }
    return out;
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    const [googleSar, erData] = await Promise.all([
      fetchGoogleFinanceSar(),
      fetchFromErApi(),
    ]);

    let rates: Record<string, number> = { ...DEFAULT_RATES };
    let updatedAt = new Date().toISOString();
    let source = "Estimasi Offline";
    let live = false;

    if (erData) {
      rates = erData.rates;
      updatedAt = erData.updatedAt;
      source = googleSar ? "Google Finance & Pasar Live" : "Kurs Pasar Live";
      live = true;
    } else {
      const fallbackLive = await fetchFromCurrencyApi();
      if (fallbackLive) {
        rates = fallbackLive;
        source = googleSar ? "Google Finance & Currency API" : "Kurs Pasar Live";
        live = true;
      }
    }

    if (googleSar) {
      rates.SAR = googleSar;
      live = true;
    }

    metric("rates.fetch", 1, {
      outcome: live ? "success" : "fallback",
      source: googleSar ? "google_finance" : "open_er_api",
    });

    return NextResponse.json(
      { rates, updatedAt, source, live },
      {
        headers: {
          "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
        },
      }
    );
  } catch {
    metric("rates.fetch", 1, { outcome: "error", source: "fallback" });
    return NextResponse.json({
      rates: DEFAULT_RATES,
      updatedAt: new Date().toISOString(),
      source: "Estimasi Offline",
      live: false,
    });
  }
}
