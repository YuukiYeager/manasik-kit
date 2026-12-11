"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Copy,
  Hash,
  Languages,
  Maximize2,
  Mic,
  MicOff,
  Pin,
  Search,
  Signpost,
  UtensilsCrossed,
  Volume2,
  X,
} from "lucide-react";
import { PHRASEBOOK, type PhraseCategory } from "@/data/phrases";
import { playSpeech } from "@/lib/audio";

interface PinnedArabicItem {
  id: string;
  indonesian: string;
  arabic: string;
  transliteration?: string | null;
}

const PHRASE_CATEGORIES: ("Semua" | PhraseCategory)[] = [
  "Semua",
  "Darurat & Tersesat",
  "Masjid & Ibadah",
  "Hotel & Transportasi",
  "Belanja & Makan",
  "Kesehatan & Apotek",
];

const VISUAL_ICON_CARDS = [
  {
    id: "vis-toilet",
    emoji: "🚽",
    label: "Toilet / Wudhu",
    indonesian: "Di mana tempat wudhu dan toilet?",
    arabic: "أَيْنَ مَكَانُ الوُضُوءِ وَدَوْرَةُ المِيَاه؟",
    transliteration: "Ayna makaanul wudhuu-i wa dauratul miyaah?",
  },
  {
    id: "vis-water",
    emoji: "💧",
    label: "Air Zamzam",
    indonesian: "Di mana air Zamzam?",
    arabic: "أَيْنَ مَاءُ زَمْزَم؟",
    transliteration: "Ayna maa-u Zamzam?",
  },
  {
    id: "vis-wheelchair",
    emoji: "♿",
    label: "Kursi Roda",
    indonesian: "Tolong, saya butuh kursi roda.",
    arabic: "مِنْ فَضْلِكَ، أَحْتَاجُ إِلَى كُرْسِيٍّ مُتَحَرِّك",
    transliteration: "Min fadhlika, ahtaaju ilaa kursiyyin mutaharrik",
  },
  {
    id: "vis-sos",
    emoji: "🆘",
    label: "Saya Tersesat",
    indonesian: "Saya tersesat, saya jamaah dari Indonesia.",
    arabic: "أَنَا تَائِه، أَنَا حَاجّ مِنْ إِنْدُونِيسْيَا",
    transliteration: "Anaa taa-ih, anaa haajj min Induunisiyaa",
  },
  {
    id: "vis-doctor",
    emoji: "🏥",
    label: "Sakit / Obat",
    indonesian: "Saya sakit, di mana klinik atau apotek terdekat?",
    arabic: "أَنَا مَرِيض، أَيْنَ أَقْرَبُ عِيَادَةٍ أَوْ صَيْدَلِيَّة؟",
    transliteration: "Anaa mariidh, ayna aqrabu 'iyaadatin aw shaydaliyyah?",
  },
  {
    id: "vis-taxi",
    emoji: "🚕",
    label: "Taksi / Hotel",
    indonesian: "Tolong antar saya ke hotel ini.",
    arabic: "وَصِّلْنِي إِلَى هَذَا الفُنْدُقِ مِنْ فَضْلِك",
    transliteration: "Washshilnii ilaa haadzal funduqi min fadhlik",
  },
  {
    id: "vis-food",
    emoji: "🍽️",
    label: "Makan Tidak Pedas",
    indonesian: "Saya mau makanan tidak pedas dan air minum.",
    arabic: "أُرِيدُ طَعَامًا بِدُونِ شَطَّةٍ وَمَاءً",
    transliteration: "Uriidu tha'aaman biduuni syaththatin wa maa-an",
  },
  {
    id: "vis-exit",
    emoji: "🚪",
    label: "Pintu Keluar",
    indonesian: "Di mana pintu keluar terdekat?",
    arabic: "أَيْنَ أَقْرَبُ مَخْرَج؟",
    transliteration: "Ayna aqrabu makhraj?",
  },
];

const HARAMAIN_SIGNS = [
  { ar: "المطاف", latin: "Al-Mathaaf", id: "Area Tawaf (Keliling Ka'bah)" },
  { ar: "المسعى", latin: "Al-Mas'aa", id: "Jalur Sa'i (Shafa – Marwah)" },
  { ar: "مخرج", latin: "Makhraj", id: "Pintu Keluar" },
  { ar: "مدخل", latin: "Madkhal", id: "Pintu Masuk" },
  { ar: "دورات مياه", latin: "Dauraat Miyaah", id: "Toilet / Kamar Mandi" },
  { ar: "مواضئ / وضوء", latin: "Wudhuu'", id: "Tempat Wudhu" },
  { ar: "للنساء فقط", latin: "Lin-nisaa' faqat", id: "Khusus Wanita" },
  { ar: "للرجال فقط", latin: "Lir-rijaal faqat", id: "Khusus Pria" },
  { ar: "الدور الأرضي", latin: "Ad-Daurul Ardhii", id: "Lantai Dasar (Ground Floor)" },
  { ar: "الطابق الأول", latin: "Ath-Thaabiqul Awwal", id: "Lantai 1" },
  { ar: "الطابق الثاني", latin: "Ath-Thaabiquts-Tsaanii", id: "Lantai 2" },
  { ar: "السطح", latin: "As-Sathh", id: "Atap / Roof Masjid" },
];

const SAUDI_FOOD_MENU = [
  { emoji: "🍗", name: "Al-Baik / Broast Chicken", ar: "دجاج بروست (عادي / حراق)", latin: "Dajaaj Broast ('Aadi = Original / Harraaq = Pedas)", desc: "Ayam goreng krispi favorit jamaah Indonesia; tersedia versi biasa & pedas + saus bawang putih (Toum)." },
  { emoji: "🍛", name: "Nasi Mandi (Ayam/Kambing)", ar: "مندي دجاج / مندي لحم", latin: "Mandi Dajaaj / Mandi Lahm", desc: "Nasi basmati asap khas Yaman yang gurih lembut dengan daging panggang dalam tungku tanah (tidak pedas)." },
  { emoji: "🍚", name: "Nasi Bukhari", ar: "رز بخاري", latin: "Ruz Bukhaari", desc: "Nasi rempah oranye dengan wortel & kismis, biasanya disajikan bersama ayam panggang (Syawayah)." },
  { emoji: "🍲", name: "Nasi Kabsah", ar: "كبسة دجاج / لحم", latin: "Kabsah Dajaaj / Lahm", desc: "Hidangan nasional Arab Saudi dengan rempah kapulaga, cengkeh, dan kayu manis yang harum." },
  { emoji: "🌯", name: "Shawarma (Kebab Arab)", ar: "شاورما دجاج / لحم", latin: "Syaawarma Dajaaj / Lahm", desc: "Roti pita gulung isi daging ayam/sapi panggang iris, kentang, dan saus bawang putih — praktis & murah (5–10 SAR)." },
  { emoji: "🧆", name: "Falafel / Ta'miyah", ar: "فلافل", latin: "Falaafil", desc: "Gorengan kacang arab & rempah yang renyah (cocok untuk vegetarian / sarapan cepat)." },
  { emoji: "🫓", name: "Mutabbaq (Martabak Arab)", ar: "مطبق مالح / حلو", latin: "Muthabbaq Maalih (Asin) / Hulw (Manis)", desc: "Mirip martabak telur atau martabak pisang/keju — sangat cocok dengan lidah Indonesia." },
  { emoji: "🥣", name: "Ful & Roti Tamis", ar: "فول وتميس", latin: "Fuul wa Tamiis", desc: "Menu sarapan khas Saudi: bubur kacang fava berbumbu hangat dicocol roti panggang lebar (Tamis)." },
  { emoji: "☕", name: "Teh Susu Karak (Karak Chai)", ar: "شاي كرك", latin: "Syaai Karak", desc: "Teh susu hangat beraroma kapulaga & kayu manis; sangat nikmat diminum malam hari di Madinah." },
  { emoji: "🫖", name: "Kopi Arab (Qahwah Arabiyah)", ar: "قهوة عربية", latin: "Qahwah 'Arabiyyah", desc: "Kopi ringan berwarna keemasan beraroma kapulaga, biasa disajikan tanpa gula bersama kurma." },
  { emoji: "🥭", name: "Jus Segar (Mangga / Alpukat)", ar: "عصير مانجو / أفوكادو", latin: "'Ashiir Maanjuu / Afuukaaduu", desc: "Jus buah murni kental tanpa air berlebih; cocok mengembalikan energi setelah Tawaf & Sa'i." },
];

const FOOD_ORDER_SHORTCUTS = [
  { label: "Tidak pedas", ar: "بدون شطة من فضلك", latin: "Biduuni syaththah min fadhlik" },
  { label: "Tanpa es", ar: "بدون ثلج من فضلك", latin: "Biduuni tsalj min fadhlik" },
  { label: "Bungkus (Take Away)", ar: "سفري من فضلك", latin: "Safari min fadhlik" },
  { label: "Makan di sini", ar: "محلي من فضلك", latin: "Mahalli min fadhlik" },
  { label: "Minta air hangat", ar: "أريد ماءً دافئاً", latin: "Uriidu maa-an daafi-an" },
  { label: "Berapa totalnya?", ar: "كم الحساب؟", latin: "Kam al-hisaab?" },
];

const EASTERN_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

function toEasternArabicDigits(input: string): string {
  return input.replace(/[0-9]/g, (d) => EASTERN_DIGITS[Number(d)]);
}

function toLatinDigits(input: string): string {
  return input.replace(/[٠-٩]/g, (d) => String(EASTERN_DIGITS.indexOf(d)));
}

function speakText(text: string, lang: "ar-SA" | "id-ID") {
  void playSpeech(text, lang === "ar-SA" ? "ar" : "id", { style: "chat" });
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult:
    | ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
    | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export default function TerjemahanPage() {
  const [subTab, setSubTab] = useState<"translate" | "ikon" | "menu" | "angka">(
    "translate"
  );
  const [direction, setDirection] = useState<"id-ar" | "ar-id">("id-ar");
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<{
    translatedText: string;
    transliteration: string | null;
    provider: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Pinned Arabic phrases
  const [pinnedPhrases, setPinnedPhrases] = useState<PinnedArabicItem[]>([]);

  // Voice-to-Arabic
  const [listening, setListening] = useState(false);
  const [voiceHint, setVoiceHint] = useState("");
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  // Eastern Arabic digit converter
  const [digitInput, setDigitInput] = useState("79");

  const [category, setCategory] = useState<"Semua" | PhraseCategory>("Semua");
  const [phraseSearch, setPhraseSearch] = useState("");
  const [fullscreenCard, setFullscreenCard] = useState<{
    arabic: string;
    indonesian: string;
    transliteration?: string | null;
  } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("manasik_pinned_arabic_v1");
      if (saved) setPinnedPhrases(JSON.parse(saved));
    } catch {}
  }, []);

  const togglePinPhrase = (item: PinnedArabicItem) => {
    setPinnedPhrases((prev) => {
      const exists = prev.some((p) => p.id === item.id || p.arabic === item.arabic);
      const next = exists
        ? prev.filter((p) => p.id !== item.id && p.arabic !== item.arabic)
        : [item, ...prev].slice(0, 20);
      try {
        localStorage.setItem("manasik_pinned_arabic_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const isPinned = (arabic: string) =>
    pinnedPhrases.some((p) => p.arabic === arabic);

  const translateNow = async (
    textToTranslate: string,
    dir: "id-ar" | "ar-id",
    autoSpeak = false
  ) => {
    if (!textToTranslate.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToTranslate, direction: dir }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menerjemahkan teks.");
        return;
      }
      setResult({
        translatedText: data.translatedText,
        transliteration: data.transliteration,
        provider: data.provider,
      });
      if (autoSpeak && data.translatedText) {
        speakText(data.translatedText, dir === "id-ar" ? "ar-SA" : "id-ID");
      }
    } catch {
      setError(
        "Koneksi internet bermasalah. Anda tetap bisa memakai Buku Frasa Cepat & Kamus Ikon di bawah."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTranslate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    await translateNow(inputText, direction, false);
  };

  const toggleVoiceInput = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceHint(
        "Browser ini belum mendukung perekam suara. Gunakan Chrome Android/Desktop atau Safari terbaru."
      );
      return;
    }

    setVoiceHint("");
    setError("");
    const rec = new SpeechRec();
    rec.lang = direction === "id-ar" ? "id-ID" : "ar-SA";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript?.trim() || "";
      if (transcript) {
        setInputText(transcript);
        setVoiceHint(`Terdengar: "${transcript}" — menerjemahkan & memutar suara...`);
        void translateNow(transcript, direction, true);
      }
    };

    rec.onerror = (ev) => {
      setListening(false);
      setVoiceHint(
        ev.error === "not-allowed"
          ? "Izin mikrofon ditolak. Aktifkan izin mikrofon di browser Anda."
          : "Suara tidak terdengar jelas. Silakan ketuk mikrofon lagi."
      );
    };

    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const swapDirection = () => {
    setDirection((prev) => (prev === "id-ar" ? "ar-id" : "id-ar"));
    if (result?.translatedText) {
      setInputText(result.translatedText);
      setResult(null);
    }
  };

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const filteredPhrases = PHRASEBOOK.filter((item) => {
    if (category !== "Semua" && item.category !== category) return false;
    const q = phraseSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      item.indonesian.toLowerCase().includes(q) ||
      item.transliteration.toLowerCase().includes(q) ||
      item.arabic.includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
          <Languages className="w-6 h-6 text-[#0b4f3a]" />
          Terjemahan, Kamus Ikon &amp; Frasa Arab
        </h1>
        <p className="text-sm text-[#52635c]">
          Bicara langsung ke suara Arab, <strong>Pin (Sematkan)</strong> kata
          Arab yang sering dipakai, ketuk Kamus Ikon Lansia, atau baca Angka
          Arab &amp; papan rambu masjid.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar bg-white p-1.5 rounded-2xl border border-[#e5e0d5]">
        {[
          { id: "translate", label: "Terjemahan & Frasa", icon: Languages },
          { id: "ikon", label: "Kamus Ikon Lansia", icon: Volume2 },
          { id: "menu", label: "Menu Makan Arab", icon: UtensilsCrossed },
          { id: "angka", label: "Angka Arab & Rambu", icon: Signpost },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() =>
                setSubTab(t.id as "translate" | "ikon" | "menu" | "angka")
              }
              className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                subTab === t.id
                  ? "bg-[#0b4f3a] text-white"
                  : "text-[#52635c] hover:bg-[#faf8f3]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* PINNED ARABIC PHRASES BAR (ALWAYS AT TOP WHEN NON-EMPTY!) */}
      {pinnedPhrases.length > 0 ? (
        <section className="bg-amber-50/80 border border-amber-300 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-sm text-amber-950 flex items-center gap-1.5">
              <Pin className="w-4 h-4 text-[#8a6518]" />
              Frasa Arab Disematkan ({pinnedPhrases.length})
            </h2>
            <span className="text-[11px] font-semibold text-amber-900">
              Akses 1-ketuk cepat
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {pinnedPhrases.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-[#e5e0d5] p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="font-bold text-xs text-[#17231e] truncate">
                    {p.indonesian}
                  </p>
                  <p className="font-arabic text-lg text-[#0b4f3a] truncate">
                    {p.arabic}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakText(p.arabic, "ar-SA")}
                    className="p-2 rounded-lg bg-[#0b4f3a] text-white cursor-pointer"
                    aria-label="Putar suara"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFullscreenCard({
                        arabic: p.arabic,
                        indonesian: p.indonesian,
                        transliteration: p.transliteration,
                      })
                    }
                    className="p-2 rounded-lg bg-[#f6ecd2] text-[#7a5811] cursor-pointer"
                    aria-label="Layar penuh"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePinPhrase(p)}
                    className="p-2 rounded-lg text-amber-700 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    aria-label="Lepas pin"
                  >
                    <Pin className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* SUBTAB 1: TRANSLATOR + VOICE + PHRASEBOOK */}
      {subTab === "translate" ? (
        <>
          <form
            onSubmit={handleTranslate}
            className="bg-white rounded-3xl border border-[#e5e0d5] p-5 sm:p-6 space-y-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#0b4f3a]">
                {direction === "id-ar" ? "Indonesia" : "Arab (العربية)"}
              </span>

              <button
                type="button"
                onClick={swapDirection}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#faf8f3] border border-[#e5e0d5] text-xs font-bold text-[#17231e] hover:border-[#0b4f3a] cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Tukar Bahasa</span>
              </button>

              <span className="text-sm font-bold text-[#8a6518]">
                {direction === "id-ar" ? "Arab (العربية)" : "Indonesia"}
              </span>
            </div>

            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                listening
                  ? "bg-red-600 text-white sos-pulse"
                  : "bg-emerald-50 hover:bg-emerald-100 text-[#0b4f3a] border-2 border-[#0b4f3a]/30"
              }`}
            >
              {listening ? (
                <>
                  <MicOff className="w-5 h-5" />
                  <span>Mendengarkan... Ketuk untuk Selesai</span>
                </>
              ) : (
                <>
                  <Mic className="w-5 h-5" />
                  <span>
                    Bicara Langsung (
                    {direction === "id-ar"
                      ? "Indonesia → Suara Arab"
                      : "Arab → Indonesia"}
                    )
                  </span>
                </>
              )}
            </button>

            {voiceHint ? (
              <p className="text-xs font-semibold text-[#0b4f3a] bg-[#faf8f3] border border-[#e5e0d5] px-3.5 py-2 rounded-xl">
                {voiceHint}
              </p>
            ) : null}

            <textarea
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                direction === "id-ar"
                  ? "Atau ketik kalimat Indonesia... contoh: Tolong antar saya ke Masjidil Haram pintu 79"
                  : "اكتب النص العربي هنا..."
              }
              className={`w-full p-4 rounded-2xl border border-[#e5e0d5] bg-[#faf8f3] text-base focus:outline-none focus:border-[#0b4f3a] ${
                direction === "ar-id" ? "font-arabic text-right text-xl" : ""
              }`}
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Saya tersesat, saya jamaah dari Indonesia.",
                  "Di mana tempat wudhu dan toilet?",
                  "Berapa harga ini?",
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setDirection("id-ar");
                      setInputText(sample);
                      void translateNow(sample, "id-ar", false);
                    }}
                    className="text-xs px-2.5 py-1 rounded-lg bg-[#faf8f3] border border-[#e5e0d5] text-[#52635c] hover:text-[#0b4f3a] cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={loading || !inputText.trim()}
                className="px-6 py-2.5 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-bold text-sm cursor-pointer disabled:opacity-50"
              >
                {loading ? "Menerjemahkan..." : "Terjemahkan"}
              </button>
            </div>

            {error ? (
              <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
                {error}
              </p>
            ) : null}

            {result ? (
              <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold uppercase text-[#0b4f3a]">
                    Hasil Terjemahan ({result.provider})
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        speakText(
                          result.translatedText,
                          direction === "id-ar" ? "ar-SA" : "id-ID"
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0b4f3a] text-white text-xs font-bold cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Suara
                    </button>
                    {direction === "id-ar" ? (
                      <button
                        type="button"
                        onClick={() =>
                          togglePinPhrase({
                            id: `custom-${Date.now()}`,
                            indonesian: inputText,
                            arabic: result.translatedText,
                            transliteration: result.transliteration,
                          })
                        }
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                          isPinned(result.translatedText)
                            ? "bg-amber-500 text-white border-amber-500"
                            : "bg-white text-[#7a5811] border-amber-300"
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                        {isPinned(result.translatedText) ? "Disematkan" : "Pin"}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => copyText("result", result.translatedText)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-xs font-bold text-[#0b4f3a] cursor-pointer"
                    >
                      {copiedId === "result" ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      Salin
                    </button>
                    {direction === "id-ar" ? (
                      <button
                        type="button"
                        onClick={() =>
                          setFullscreenCard({
                            arabic: result.translatedText,
                            indonesian: inputText,
                            transliteration: result.transliteration,
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#c89b3c] text-white text-xs font-bold cursor-pointer"
                      >
                        <Maximize2 className="w-3.5 h-3.5" /> Layar Penuh
                      </button>
                    ) : null}
                  </div>
                </div>

                <p
                  className={
                    direction === "id-ar"
                      ? "font-arabic text-3xl text-right text-[#17231e]"
                      : "text-lg font-bold text-[#17231e]"
                  }
                >
                  {result.translatedText}
                </p>

                {result.transliteration ? (
                  <p className="text-sm italic text-[#0b4f3a] font-medium">
                    Cara baca: {result.transliteration}
                  </p>
                ) : null}
              </div>
            ) : null}
          </form>

          {/* Phrasebook with Pin */}
          <section className="space-y-4">
            <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#52635c] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={phraseSearch}
                  onChange={(e) => setPhraseSearch(e.target.value)}
                  placeholder="Cari frasa (mis. tersesat, pintu, taksi, obat, kurma, tawar)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PHRASE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      category === cat
                        ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                        : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredPhrases.map((phrase) => {
                const pinned = isPinned(phrase.arabic);
                return (
                  <div
                    key={phrase.id}
                    className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#faf8f3] text-[#8a6518] border border-[#e5e0d5]">
                          {phrase.category}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            togglePinPhrase({
                              id: phrase.id,
                              indonesian: phrase.indonesian,
                              arabic: phrase.arabic,
                              transliteration: phrase.transliteration,
                            })
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                            pinned
                              ? "bg-amber-500 text-white border-amber-500"
                              : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5] hover:border-amber-400"
                          }`}
                        >
                          <Pin className="w-3 h-3" />
                          {pinned ? "Di-Pin" : "Pin"}
                        </button>
                      </div>
                      <p className="font-bold text-sm sm:text-base text-[#17231e]">
                        {phrase.indonesian}
                      </p>
                      <p className="font-arabic text-2xl text-right text-[#0b4f3a] bg-[#faf8f3] px-3 py-2 rounded-xl">
                        {phrase.arabic}
                      </p>
                      <p className="text-xs italic text-[#52635c]">
                        {phrase.transliteration}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => speakText(phrase.arabic, "ar-SA")}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold hover:bg-[#0f6b4e] cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Putar Suara
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFullscreenCard({
                            arabic: phrase.arabic,
                            indonesian: phrase.indonesian,
                            transliteration: phrase.transliteration,
                          })
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#f6ecd2] text-[#7a5811] text-xs font-bold cursor-pointer"
                      >
                        <Maximize2 className="w-3.5 h-3.5" /> Tunjukkan
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      ) : null}

      {/* SUBTAB 2: KAMUS VISUAL IKON DARURAT LANSIA */}
      {subTab === "ikon" ? (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-[#52635c] bg-white border border-[#e5e0d5] rounded-2xl p-4">
            Khusus lansia atau situasi darurat: cukup <strong>ketuk gambar</strong>{" "}
            di bawah untuk langsung membunyikan suara Bahasa Arab-nya, atau
            ketuk <strong>Layar Penuh</strong> untuk ditunjukkan ke orang sekitar.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {VISUAL_ICON_CARDS.map((card) => (
              <div
                key={card.id}
                className="bg-white rounded-3xl border border-[#e5e0d5] p-4 flex flex-col items-center text-center justify-between gap-3 hover:border-[#0b4f3a] transition-all"
              >
                <button
                  type="button"
                  onClick={() => speakText(card.arabic, "ar-SA")}
                  className="w-full flex flex-col items-center gap-2 cursor-pointer"
                >
                  <span className="text-5xl leading-none">{card.emoji}</span>
                  <span className="font-extrabold text-sm text-[#17231e]">
                    {card.label}
                  </span>
                  <span className="font-arabic text-base text-[#0b4f3a] leading-snug">
                    {card.arabic}
                  </span>
                </button>

                <div className="flex w-full gap-1.5">
                  <button
                    type="button"
                    onClick={() => speakText(card.arabic, "ar-SA")}
                    className="flex-1 py-2 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Suara
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFullscreenCard({
                        arabic: card.arabic,
                        indonesian: card.indonesian,
                        transliteration: card.transliteration,
                      })
                    }
                    className="p-2 rounded-xl bg-[#f6ecd2] text-[#7a5811] cursor-pointer"
                    aria-label="Layar penuh"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* SUBTAB 3: KONVERTER ANGKA ARAB TIMUR & PAPAN RAMBU MASJID */}
      {subTab === "angka" ? (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#e5e0d5] p-5 sm:p-6 space-y-4">
            <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
              <Hash className="w-5 h-5 text-[#0b4f3a]" />
              Konverter Angka Arab Timur (Pintu Masjid, Lift &amp; Harga Pasar)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="text-xs font-bold text-[#52635c] block mb-1">
                  Ketik Angka Biasa atau Arab (mis. 79 atau ٧٩):
                </label>
                <input
                  type="text"
                  value={digitInput}
                  onChange={(e) => setDigitInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-[#e5e0d5] bg-[#faf8f3] text-2xl font-mono font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-3">
                  <span className="text-[11px] font-bold text-[#52635c] block">
                    Angka Arab Saudi
                  </span>
                  <span className="font-arabic text-3xl font-bold text-[#0b4f3a]">
                    {toEasternArabicDigits(toLatinDigits(digitInput)) || "-"}
                  </span>
                </div>
                <div className="rounded-2xl bg-[#f6ecd2]/70 border border-[#e5c774] p-3">
                  <span className="text-[11px] font-bold text-[#6e5010] block">
                    Angka Latin (0–9)
                  </span>
                  <span className="text-3xl font-mono font-extrabold text-[#7a5811]">
                    {toLatinDigits(digitInput) || "-"}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 pt-1">
              {EASTERN_DIGITS.map((arD, num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setDigitInput((prev) => `${prev}${num}`)}
                  className="rounded-xl bg-[#faf8f3] border border-[#e5e0d5] hover:border-[#0b4f3a] py-2 text-center cursor-pointer"
                >
                  <span className="font-arabic text-xl font-bold text-[#0b4f3a] block leading-none">
                    {arD}
                  </span>
                  <span className="text-xs font-mono font-bold text-[#52635c]">
                    {num}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <section className="space-y-3">
            <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
              <Signpost className="w-5 h-5 text-[#c89b3c]" />
              Arti Papan Petunjuk Umum di Masjidil Haram, Nabawi &amp; Bandara
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {HARAMAIN_SIGNS.map((sign) => (
                <div
                  key={sign.ar}
                  className="bg-white rounded-2xl border border-[#e5e0d5] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-sm text-[#17231e]">{sign.id}</p>
                    <p className="text-xs italic text-[#52635c]">{sign.latin}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(sign.ar, "ar-SA")}
                    className="font-arabic text-2xl text-[#0b4f3a] bg-[#faf8f3] px-3 py-1 rounded-xl border border-[#e5e0d5] shrink-0 cursor-pointer"
                    title="Putar suara"
                  >
                    {sign.ar}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* SUBTAB: KAMUS MENU MAKANAN & MINUMAN ARAB */}
      {subTab === "menu" ? (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
            <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
              <UtensilsCrossed className="w-5 h-5 text-[#c89b3c]" />
              Kalimat Cepat Saat Memesan Makanan (1 Ketuk Suara)
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {FOOD_ORDER_SHORTCUTS.map((sh) => (
                <button
                  key={sh.label}
                  type="button"
                  onClick={() => speakText(sh.ar, "ar-SA")}
                  className="text-left p-3 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] hover:border-[#0b4f3a] space-y-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-xs text-[#17231e]">
                      {sh.label}
                    </span>
                    <Volume2 className="w-3.5 h-3.5 text-[#0b4f3a] shrink-0" />
                  </div>
                  <p className="font-arabic text-lg text-right text-[#0b4f3a]">
                    {sh.ar}
                  </p>
                  <p className="text-[11px] italic text-[#52635c]">{sh.latin}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {SAUDI_FOOD_MENU.map((item) => (
              <div
                key={item.name}
                className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                      <span className="text-2xl">{item.emoji}</span>
                      <span>{item.name}</span>
                    </h3>
                  </div>
                  <p className="font-arabic text-2xl text-right text-[#0b4f3a] bg-[#faf8f3] px-3 py-2 rounded-xl">
                    {item.ar}
                  </p>
                  <p className="text-xs italic text-[#8a6518] font-medium">
                    {item.latin}
                  </p>
                  <p className="text-xs text-[#52635c] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => speakText(`أريد ${item.ar} من فضلك`, "ar-SA")}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Suara Pesan
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFullscreenCard({
                        arabic: `أريد ${item.ar} من فضلك`,
                        indonesian: `Saya mau pesan ${item.name}`,
                        transliteration: item.latin,
                      })
                    }
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#f6ecd2] text-[#7a5811] text-xs font-bold cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Tunjukkan
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Full-screen Show-to-Local Modal */}
      {fullscreenCard ? (
        <div
          className="fixed inset-0 z-50 bg-[#0b4f3a] text-white p-6 flex flex-col items-center justify-center text-center"
          onClick={() => setFullscreenCard(null)}
        >
          <button
            type="button"
            onClick={() => setFullscreenCard(null)}
            className="absolute top-5 right-5 p-3 rounded-full bg-white/15 text-white cursor-pointer"
            aria-label="Tutup layar penuh"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="max-w-2xl space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs uppercase tracking-widest text-[#e5c774] font-bold">
              Tunjukkan Layar Ini ke Petugas / Warga Lokal
            </p>
            <p className="font-arabic text-4xl sm:text-6xl leading-loose">
              {fullscreenCard.arabic}
            </p>
            {fullscreenCard.transliteration ? (
              <p className="text-lg text-[#e5c774] italic">
                {fullscreenCard.transliteration}
              </p>
            ) : null}
            <p className="text-base sm:text-lg text-emerald-100">
              ({fullscreenCard.indonesian})
            </p>
            <button
              type="button"
              onClick={() => speakText(fullscreenCard.arabic, "ar-SA")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-[#0b4f3a] font-bold text-base cursor-pointer"
            >
              <Volume2 className="w-5 h-5" /> Putar Suara Arab
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
