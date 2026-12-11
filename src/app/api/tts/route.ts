import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const startedAt = performance.now();
  const rawText = (request.nextUrl.searchParams.get("text") || "").trim();
  const langParam = (request.nextUrl.searchParams.get("lang") || "ar").toLowerCase();
  const tl = langParam.startsWith("id") ? "id" : "ar";

  if (!rawText) {
    return NextResponse.json({ error: "Teks kosong." }, { status: 400 });
  }

  // Keep each TTS chunk concise for reliable upstream synthesis
  const text = rawText.slice(0, 200);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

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

    if (!res.ok) {
      metric("tts.synthesize", 1, { outcome: "upstream_error", lang: tl });
      return NextResponse.json(
        { error: "Layanan suara sementara tidak tersedia." },
        { status: 502 }
      );
    }

    const audioBuffer = await res.arrayBuffer();
    if (audioBuffer.byteLength < 100) {
      metric("tts.synthesize", 1, { outcome: "empty", lang: tl });
      return NextResponse.json(
        { error: "Audio kosong." },
        { status: 502 }
      );
    }

    metric("tts.synthesize", 1, { outcome: "success", lang: tl });
    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    clearTimeout(timer);
    metric("tts.synthesize", 1, { outcome: "error", lang: tl });
    return NextResponse.json(
      { error: "Gagal mengambil audio suara." },
      { status: 503 }
    );
  } finally {
    metric("tts.duration_ms", performance.now() - startedAt);
  }
}
