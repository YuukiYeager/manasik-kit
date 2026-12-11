import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { EdgeTTS } from "@andresaya/edge-tts";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function synthesizeNeuralEdge(
  text: string,
  lang: "ar" | "id",
  style: "doa" | "chat"
): Promise<Buffer | null> {
  const voice = lang === "id" ? "id-ID-ArdiNeural" : "ar-SA-HamedNeural";
  const rate =
    lang === "id" ? "-4%" : style === "doa" ? "-18%" : "-6%";
  const pitch = lang === "ar" && style === "doa" ? "-2Hz" : "0Hz";

  try {
    const tts = new EdgeTTS({ timeout: 5500 });
    await tts.synthesize(text, voice, {
      rate,
      pitch,
      outputFormat: "audio-24khz-96kbitrate-mono-mp3",
      timeout: 5500,
    });
    const buf = tts.toBuffer();
    if (buf && buf.length >= 200) {
      return buf;
    }
    return null;
  } catch {
    return null;
  }
}

async function synthesizeGoogleFallback(
  text: string,
  tl: "ar" | "id"
): Promise<ArrayBuffer | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const upstreamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encodeURIComponent(
      text
    )}`;

    const res = await fetch(upstreamUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Referer: "https://translate.google.com/",
      },
      cache: "no-store",
    });
    clearTimeout(timer);

    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    return buf.byteLength >= 100 ? buf : null;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

export async function GET(request: NextRequest) {
  const startedAt = performance.now();
  const rawText = (request.nextUrl.searchParams.get("text") || "").trim();
  const langParam = (request.nextUrl.searchParams.get("lang") || "ar").toLowerCase();
  const styleParam = (request.nextUrl.searchParams.get("style") || "doa").toLowerCase();
  const tl: "ar" | "id" = langParam.startsWith("id") ? "id" : "ar";
  const style: "doa" | "chat" = styleParam === "chat" ? "chat" : "doa";

  if (!rawText) {
    return NextResponse.json({ error: "Teks kosong." }, { status: 400 });
  }

  const text = rawText.slice(0, 260);

  try {
    // 1. Primary: Neural Saudi Arabic / Indonesian voice (calm & articulate for doa)
    const neuralBuf = await synthesizeNeuralEdge(text, tl, style);
    if (neuralBuf) {
      metric("tts.synthesize", 1, { outcome: "neural_success", lang: tl, style });
      return new NextResponse(new Uint8Array(neuralBuf), {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=86400, s-maxage=604800",
        },
      });
    }

    // 2. Fallback: Google Translate TTS if Edge throttles
    const fallbackBuf = await synthesizeGoogleFallback(text.slice(0, 200), tl);
    if (fallbackBuf) {
      metric("tts.synthesize", 1, { outcome: "fallback_success", lang: tl, style });
      return new NextResponse(fallbackBuf, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=86400, s-maxage=604800",
        },
      });
    }

    metric("tts.synthesize", 1, { outcome: "upstream_error", lang: tl, style });
    return NextResponse.json(
      { error: "Layanan suara sementara tidak tersedia." },
      { status: 502 }
    );
  } catch {
    metric("tts.synthesize", 1, { outcome: "error", lang: tl, style });
    return NextResponse.json(
      { error: "Gagal mengambil audio suara." },
      { status: 503 }
    );
  } finally {
    metric("tts.duration_ms", performance.now() - startedAt);
  }
}
