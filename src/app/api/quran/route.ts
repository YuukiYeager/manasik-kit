import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export interface QuranAyahPayload {
  number: number;
  numberInSurah: number;
  juz: number;
  page: number;
  sajda: boolean;
  arabicUthmani: string;
  translationId: string;
  transliteration: string;
}

const BISMILLAH_PREFIX_RE =
  /^[\ufeff\s]*بِسْمِ\s+ٱللَّهِ\s+ٱلرَّحْمَٰنِ\s+ٱلرَّحِيمِ\s*/u;

export async function GET(request: NextRequest) {
  const surahParam = Number(request.nextUrl.searchParams.get("surah") || "1");
  if (!Number.isInteger(surahParam) || surahParam < 1 || surahParam > 114) {
    return NextResponse.json(
      { error: "Nomor surah harus antara 1 sampai 114." },
      { status: 400 }
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(
      `https://api.alquran.cloud/v1/surah/${surahParam}/editions/quran-uthmani,id.indonesian,en.transliteration`,
      {
        signal: controller.signal,
        next: { revalidate: 2592000 },
      }
    );
    clearTimeout(timer);

    if (!res.ok) {
      return NextResponse.json(
        { error: "Gagal mengambil data Al-Qur'an." },
        { status: 502 }
      );
    }

    const json = await res.json();
    const editions = json?.data;
    if (!Array.isArray(editions) || editions.length < 2) {
      return NextResponse.json(
        { error: "Format data Al-Qur'an tidak valid." },
        { status: 502 }
      );
    }

    const uthmani = editions[0];
    const indonesian = editions[1];
    const translit = editions[2];

    const ayahs: QuranAyahPayload[] = (uthmani.ayahs || []).map(
      (a: Record<string, unknown>, idx: number) => {
        let arabicText = String(a.text || "").replace(/^\ufeff/, "").trim();
        // Surah 2..114 (except 9 At-Taubah) attach Bismillah at start of Ayah 1; strip it because Mushaf shows dedicated Bismillah header
        if (surahParam !== 1 && surahParam !== 9 && idx === 0) {
          arabicText = arabicText.replace(BISMILLAH_PREFIX_RE, "").trim();
        }
        return {
          number: Number(a.number),
          numberInSurah: Number(a.numberInSurah),
          juz: Number(a.juz),
          page: Number(a.page),
          sajda: Boolean(a.sajda),
          arabicUthmani: arabicText,
          translationId: String(indonesian.ayahs?.[idx]?.text || "").trim(),
          transliteration: String(translit?.ayahs?.[idx]?.text || "").trim(),
        };
      }
    );

    return NextResponse.json(
      {
        surah: surahParam,
        arabicName: String(uthmani.name || ""),
        englishName: String(uthmani.englishName || ""),
        revelationType:
          uthmani.revelationType === "Medinan" ? "Madaniyah" : "Makkiyah",
        ayahs,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, max-age=86400, s-maxage=2592000",
        },
      }
    );
  } catch {
    clearTimeout(timer);
    return NextResponse.json(
      { error: "Koneksi ke server Mushaf Utsmani terputus." },
      { status: 503 }
    );
  }
}
