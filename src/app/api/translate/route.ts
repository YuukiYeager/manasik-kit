import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { PHRASEBOOK } from "@/data/phrases";

const MINI_GLOSSARY_ID_AR: Record<string, { ar: string; latin: string }> = {
  saya: { ar: "أنا", latin: "anaa" },
  tersesat: { ar: "تائه", latin: "taa-ih" },
  tolong: { ar: "من فضلك", latin: "min fadhlika" },
  "terima kasih": { ar: "شكراً جزيلاً", latin: "syukran jaziilan" },
  "di mana": { ar: "أين", latin: "ayna" },
  hotel: { ar: "فندق", latin: "funduq" },
  masjid: { ar: "مسجد", latin: "masjid" },
  pintu: { ar: "باب", latin: "baab" },
  toilet: { ar: "دورة المياه", latin: "dauratul miyaah" },
  wudhu: { ar: "الوضوء", latin: "al-wudhuu'" },
  air: { ar: "ماء", latin: "maa'" },
  makan: { ar: "طعام", latin: "tha'aam" },
  berapa: { ar: "بكم", latin: "bikam" },
  harga: { ar: "السعر", latin: "as-si'r" },
  kurma: { ar: "تمر", latin: "tamr" },
  sakit: { ar: "مريض", latin: "mariidh" },
  obat: { ar: "دواء", latin: "dawaa'" },
  "rumah sakit": { ar: "مستشفى", latin: "mustasyfaa" },
  taksi: { ar: "تاكسي", latin: "taaksii" },
  bandara: { ar: "مطار", latin: "mathaar" },
  pembimbing: { ar: "مطوف", latin: "muthawwif" },
  indonesia: { ar: "إندونيسيا", latin: "Induunisiyaa" },
  "kursi roda": { ar: "كرسي متحرك", latin: "kursii mutaharrik" },
};

export async function POST(request: NextRequest) {
  const startedAt = performance.now();

  try {
    const body = (await request.json()) as {
      text?: string;
      direction?: "id-ar" | "ar-id";
    };

    const text = (body.text || "").trim();
    const direction = body.direction === "ar-id" ? "ar-id" : "id-ar";

    if (!text) {
      return NextResponse.json(
        { error: "Masukkan teks yang ingin diterjemahkan." },
        { status: 400 }
      );
    }

    if (text.length > 500) {
      return NextResponse.json(
        { error: "Maksimal 500 karakter per terjemahan." },
        { status: 400 }
      );
    }

    // 1. Check curated Hajj/Umrah phrasebook first for highest domain accuracy
    const normalized = text.toLowerCase().replace(/[?.!,]+$/g, "").trim();
    const matchedPhrase = PHRASEBOOK.find((item) => {
      const candidate =
        direction === "id-ar"
          ? item.indonesian.toLowerCase().replace(/[?.!,]+$/g, "").trim()
          : item.arabic.trim();
      return candidate === normalized;
    });

    if (matchedPhrase) {
      metric("translate.request", 1, {
        outcome: "success",
        provider: "phrasebook",
        direction,
      });
      return NextResponse.json({
        translatedText:
          direction === "id-ar"
            ? matchedPhrase.arabic
            : matchedPhrase.indonesian,
        transliteration:
          direction === "id-ar" ? matchedPhrase.transliteration : null,
        provider: "phrasebook",
        direction,
      });
    }

    // 2. Call MyMemory translation API
    const langpair = direction === "id-ar" ? "id|ar" : "ar|id";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);

    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        text
      )}&langpair=${encodeURIComponent(langpair)}`;
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { "User-Agent": "ManasikKit/1.0" },
        cache: "no-store",
      });
      clearTimeout(timer);

      if (res.ok) {
        const data = (await res.json()) as {
          responseStatus?: number;
          responseData?: { translatedText?: string };
        };
        const translated = data.responseData?.translatedText?.trim();
        if (translated && data.responseStatus === 200) {
          metric("translate.request", 1, {
            outcome: "success",
            provider: "mymemory",
            direction,
          });
          return NextResponse.json({
            translatedText: translated,
            transliteration: null,
            provider: "online",
            direction,
          });
        }
      }
    } catch {
      clearTimeout(timer);
      // Fallback below
    }

    // 3. Offline glossary fallback if external service unreachable
    if (direction === "id-ar") {
      const exactGlossary = MINI_GLOSSARY_ID_AR[normalized];
      if (exactGlossary) {
        metric("translate.request", 1, {
          outcome: "fallback",
          provider: "glossary",
          direction,
        });
        return NextResponse.json({
          translatedText: exactGlossary.ar,
          transliteration: exactGlossary.latin,
          provider: "offline-glossary",
          direction,
        });
      }
    }

    metric("translate.request", 1, {
      outcome: "unavailable",
      provider: "none",
      direction,
    });
    return NextResponse.json(
      {
        error:
          "Layanan terjemahan online sedang tidak dapat dijangkau. Gunakan Buku Frasa Cepat di bawah yang selalu tersedia offline.",
      },
      { status: 503 }
    );
  } catch (error) {
    metric("translate.request", 1, { outcome: "error" });
    return NextResponse.json(
      {
        error: "Terjadi kesalahan saat menerjemahkan.",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  } finally {
    metric("translate.duration_ms", performance.now() - startedAt);
  }
}
