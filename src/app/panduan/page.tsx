"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BookMarked,
  CalendarDays,
  CheckCircle2,
  Compass,
  HelpCircle,
  Heart,
  MoonStar,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Target,
} from "lucide-react";
import {
  ASKAR_SECURITY_RULES,
  FIQIH_FAQ,
  FRIDAY_SUNNAH_HARAMAIN,
  HAJJ_GLOSSARY,
  HAJJ_TIMELINE_DAYS,
  IHRAM_PRODUCT_SAFETY,
  MUSLIMAH_HAID_SCENARIOS,
  SUNNAH_FASTING_ARAFAT,
} from "@/data/fiqih";
import HubSubNav from "@/components/HubSubNav";

interface MapHotspot {
  id: string;
  label: string;
  arabic: string;
  desc: string;
  tip: string;
}

const HARAM_HOTSPOTS: MapHotspot[] = [
  {
    id: "hajar-aswad",
    label: "Hajar Aswad (Titik Mulai Tawaf)",
    arabic: "الحجر الأسود",
    desc: "Sudut tenggara Ka'bah tempat memulai dan mengakhiri setiap putaran Tawaf (berlawanan arah jarum jam).",
    tip: "Cukup melambaikan tangan kanan dari jauh sambil mengucap 'Bismillahi Allahu Akbar' tanpa perlu berdesakan.",
  },
  {
    id: "multazam",
    label: "Multazam",
    arabic: "الملتزم",
    desc: "Dinding Ka'bah di antara Hajar Aswad dan Pintu Ka'bah — salah satu tempat paling mustajab untuk memanjatkan doa.",
    tip: "Jika Mataf sangat padat, Anda tetap boleh berdoa menghadap ke arah Multazam dari kejauhan.",
  },
  {
    id: "hijr-ismail",
    label: "Hijr Ismail (Al-Hatim)",
    arabic: "حجر إسماعيل",
    desc: "Area setengah lingkaran di sisi utara Ka'bah. Sholat di dalamnya bernilai seperti sholat di dalam Ka'bah.",
    tip: "Saat Tawaf, WAJIB mengelilingi dari sisi LUAR tembok Hijr Ismail agar putaran sah.",
  },
  {
    id: "rukun-yamani",
    label: "Rukun Yamani",
    arabic: "الركن اليماني",
    desc: "Sudut barat daya Ka'bah tepat sebelum Hajar Aswad.",
    tip: "Antara Rukun Yamani dan Hajar Aswad disunnahkan membaca Doa Sapu Jagat (Rabbana atina fid-dunya hasanah...).",
  },
  {
    id: "maqam-ibrahim",
    label: "Maqam Ibrahim",
    arabic: "مقام إبراهيم",
    desc: "Batu pijakan Nabi Ibrahim AS saat meninggikan dinding Ka'bah, dilindungi kubah kaca emas.",
    tip: "Setelah selesai 7 putaran Tawaf, sholat sunnah 2 rakaat di belakang Maqam Ibrahim (boleh agak mundur agar tidak menghalangi jalur Tawaf).",
  },
  {
    id: "masaa",
    label: "Jalur Sa'i (Shafa ↔ Marwah + Lampu Hijau)",
    arabic: "المسعى (الصفا والمروة)",
    desc: "Koridor ber-AC sepanjang ±394 m di sisi timur Masjidil Haram. Sa'i dimulai dari Bukit Shafa (1) dan berakhir di Bukit Marwah (7).",
    tip: "Saat melintas di antara dua tanda Lampu Neon Hijau, jamaah laki-laki disunnahkan berlari-lari kecil (raml) bila lapang.",
  },
];

const NABAWI_HOTSPOTS: MapHotspot[] = [
  {
    id: "raudhah",
    label: "Raudhah (Taman Surga)",
    arabic: "الروضة الشريفة",
    desc: "Area antara rumah (makam) Rasulullah ﷺ dan mimbar beliau — ditandai karpet berwarna hijau khas.",
    tip: "Wajib memiliki izin digital Tasreh melalui aplikasi Nusuk atau jadwal resmi rombongan.",
  },
  {
    id: "makam-nabi",
    label: "Makam Rasulullah ﷺ, Abu Bakar RA & Umar RA",
    arabic: "الحجرة النبوية الشريفة",
    desc: "Berada di bawah Kubah Hijau (Green Dome). Jamaah pria melintas lewat Babussalam (Pintu 1) sambil mengucap salam dengan suara lembut.",
    tip: "Ucapkan salam menghadap makam lalu bergeser ke kanan untuk memberi salam kepada Abu Bakar RA dan Umar RA.",
  },
  {
    id: "babussalam",
    label: "Bab As-Salam (Pintu 1)",
    arabic: "باب السلام",
    desc: "Pintu utama sisi barat daya menuju jalur ziarah Makam Rasulullah ﷺ.",
    tip: "Jalur ini satu arah; setelah selesai ziarah, jamaah keluar melalui Bab Al-Baqi'.",
  },
  {
    id: "payung-utara",
    label: "Pelataran Payung Raksasa & Pintu 21–25",
    arabic: "الساحة الشمالية (باب ٢١–٢٥)",
    desc: "Pelataran teduh dengan 250 payung otomatis; pintu 25 & 29 adalah akses utama area sholat wanita dan paling dekat dengan hotel utara.",
    tip: "Catat nomor pintu pelataran dan gunakan fitur 'Ingat Pintu Saya' agar mudah bertemu keluarga setelah sholat.",
  },
  {
    id: "baqi",
    label: "Pemakaman Al-Baqi' (Sisi Timur)",
    arabic: "بقيع الغرقد",
    desc: "Pemakaman para sahabat, istri-istri Nabi, dan ribuan penduduk Madinah tepat di sebelah timur Masjid Nabawi (dekat Pintu 37/41).",
    tip: "Biasanya dibuka untuk jamaah pria usai sholat Subuh dan Ashar.",
  },
];

function PanduanContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const [tab, setTab] = useState<
    "denah" | "faq" | "muslimah" | "glosarium" | "jumrah" | "aturan"
  >(
    initialTab === "faq" ||
      initialTab === "muslimah" ||
      initialTab === "glosarium" ||
      initialTab === "jumrah" ||
      initialTab === "aturan"
      ? initialTab
      : "denah"
  );

  // Friday Sunnah checklist state
  const [fridayChecks, setFridayChecks] = useState<string[]>([]);

  useEffect(() => {
    try {
      const savedFri = localStorage.getItem("manasik_friday_sunnah_v1");
      if (savedFri) setFridayChecks(JSON.parse(savedFri));
    } catch {
      // ignore
    }
  }, []);

  const toggleFridayCheck = (id: string) => {
    setFridayChecks((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem("manasik_friday_sunnah_v1", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Denah state
  const [mosqueMap, setMosqueMap] = useState<"haram" | "nabawi">("haram");
  const [selectedSpotId, setSelectedSpotId] = useState<string>("hajar-aswad");

  // FAQ, Glossary & Ihram Product Safety search
  const [faqSearch, setFaqSearch] = useState("");
  const [glossSearch, setGlossSearch] = useState("");
  const [ihramProdSearch, setIhramProdSearch] = useState("");

  // Muslimah selected scenario
  const [selectedScenarioId, setSelectedScenarioId] = useState(
    MUSLIMAH_HAID_SCENARIOS[0].id
  );

  // Counter Kerikil & Jumrah
  const [pebbleTarget, setPebbleTarget] = useState<7 | 49 | 70>(49);
  const [pebbleCount, setPebbleCount] = useState(0);
  const [jumrahCounts, setJumrahCounts] = useState({
    ula: 0,
    wustha: 0,
    aqabah: 0,
  });
  const [activePillar, setActivePillar] = useState<"ula" | "wustha" | "aqabah">(
    "aqabah"
  );

  const activeHotspots =
    mosqueMap === "haram" ? HARAM_HOTSPOTS : NABAWI_HOTSPOTS;
  const activeHotspot =
    activeHotspots.find((h) => h.id === selectedSpotId) ?? activeHotspots[0];

  const filteredFaq = FIQIH_FAQ.filter((f) => {
    const q = faqSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      f.question.toLowerCase().includes(q) ||
      f.shortAnswer.toLowerCase().includes(q) ||
      f.detail.toLowerCase().includes(q)
    );
  });

  const filteredGlossary = HAJJ_GLOSSARY.filter((g) => {
    const q = glossSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      g.term.toLowerCase().includes(q) || g.meaning.toLowerCase().includes(q)
    );
  });

  const filteredIhramProducts = IHRAM_PRODUCT_SAFETY.filter((p) => {
    const q = ihramProdSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.item.toLowerCase().includes(q) ||
      p.verdict.toLowerCase().includes(q) ||
      p.detail.toLowerCase().includes(q)
    );
  });

  const activeScenario =
    MUSLIMAH_HAID_SCENARIOS.find((s) => s.id === selectedScenarioId) ??
    MUSLIMAH_HAID_SCENARIOS[0];

  const throwPebble = () => {
    setJumrahCounts((prev) => {
      const nextVal = Math.min(7, prev[activePillar] + 1);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(nextVal === 7 ? [100, 60, 100] : 35);
      }
      return { ...prev, [activePillar]: nextVal };
    });
  };

  return (
    <div className="space-y-5">
      <HubSubNav group="ibadah" />
      <div>
        <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
          <BookMarked className="w-6 h-6 text-[#0b4f3a]" />
          Fiqih Lapangan, Denah Haramain &amp; Jumrah
        </h1>
        <p className="text-sm text-[#52635c]">
          Denah visual Masjidil Haram &amp; Nabawi, solusi cepat fiqih mendadak,
          panduan khusus Muslimah (haid), kamus istilah, dan counter Jumrah.
        </p>
      </div>

      {/* Scrollable Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar bg-white p-1.5 rounded-2xl border border-[#e5e0d5]">
        {[
          { id: "denah", label: "Denah Haramain", icon: Compass },
          { id: "faq", label: "FAQ Fiqih Darurat", icon: HelpCircle },
          { id: "muslimah", label: "Khusus Muslimah", icon: Heart },
          { id: "glosarium", label: "Kamus Istilah", icon: BookMarked },
          { id: "jumrah", label: "Timeline & Jumrah", icon: Target },
          { id: "aturan", label: "Aturan, Cek Ihram & Sunnah", icon: ShieldAlert },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setTab(
                  item.id as
                    | "denah"
                    | "faq"
                    | "muslimah"
                    | "glosarium"
                    | "jumrah"
                    | "aturan"
                )
              }
              className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                tab === item.id
                  ? "bg-[#0b4f3a] text-white"
                  : "text-[#52635c] hover:bg-[#faf8f3]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: INTERACTIVE SVG HARAMAIN MAP */}
      {tab === "denah" ? (
        <div className="space-y-4">
          <div className="inline-flex rounded-xl bg-white border border-[#e5e0d5] p-1">
            <button
              type="button"
              onClick={() => {
                setMosqueMap("haram");
                setSelectedSpotId("hajar-aswad");
              }}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer ${
                mosqueMap === "haram"
                  ? "bg-[#0b4f3a] text-white"
                  : "text-[#52635c]"
              }`}
            >
              Denah Masjidil Haram
            </button>
            <button
              type="button"
              onClick={() => {
                setMosqueMap("nabawi");
                setSelectedSpotId("raudhah");
              }}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer ${
                mosqueMap === "nabawi"
                  ? "bg-[#0b4f3a] text-white"
                  : "text-[#52635c]"
              }`}
            >
              Denah Masjid Nabawi
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#e5e0d5] p-4 sm:p-5 space-y-3">
              <p className="text-xs font-semibold text-[#52635c]">
                Ketuk titik pada sketsa denah di bawah untuk melihat penjelasan
                &amp; tips ibadahnya:
              </p>

              {mosqueMap === "haram" ? (
                <svg
                  viewBox="0 0 520 340"
                  className="w-full h-auto rounded-2xl bg-[#0d2b21] border border-[#d4af57]/40"
                  role="img"
                  aria-label="Denah Sketsa Masjidil Haram"
                >
                  {/* Mataf Circle */}
                  <circle
                    cx="200"
                    cy="170"
                    r="128"
                    fill="#143d2f"
                    stroke="#d4af57"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  <text
                    x="200"
                    y="62"
                    fill="#9db4a9"
                    fontSize="11"
                    textAnchor="middle"
                  >
                    Jalur Tawaf (Berlawanan Arah Jarum Jam ↺)
                  </text>

                  {/* Hijr Ismail */}
                  <path
                    d="M 168 125 A 32 32 0 0 1 232 125"
                    fill="none"
                    stroke="#e5c774"
                    strokeWidth="5"
                    className="cursor-pointer"
                    onClick={() => setSelectedSpotId("hijr-ismail")}
                  />

                  {/* Ka'bah */}
                  <rect
                    x="168"
                    y="138"
                    width="64"
                    height="64"
                    rx="4"
                    fill="#111815"
                    stroke="#e5c774"
                    strokeWidth="3"
                  />
                  <line
                    x1="168"
                    y1="154"
                    x2="232"
                    y2="154"
                    stroke="#e5c774"
                    strokeWidth="4"
                  />
                  <text
                    x="200"
                    y="178"
                    fill="#e5c774"
                    fontSize="12"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    KA&apos;BAH
                  </text>

                  {/* Masa'a Corridor (East) */}
                  <rect
                    x="375"
                    y="40"
                    width="115"
                    height="260"
                    rx="14"
                    fill="#143d2f"
                    stroke="#34d399"
                    strokeWidth="2"
                    className="cursor-pointer"
                    onClick={() => setSelectedSpotId("masaa")}
                  />
                  <text
                    x="432"
                    y="66"
                    fill="#e5c774"
                    fontSize="12"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    MARWAH (Akhir 7)
                  </text>
                  <rect
                    x="395"
                    y="148"
                    width="75"
                    height="36"
                    rx="6"
                    fill="#059669"
                    fillOpacity="0.45"
                    stroke="#34d399"
                  />
                  <text
                    x="432"
                    y="170"
                    fill="#ecfdf5"
                    fontSize="10"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    Lampu Hijau
                  </text>
                  <text
                    x="432"
                    y="286"
                    fill="#e5c774"
                    fontSize="12"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    SHAFA (Mulai 1)
                  </text>

                  {/* Clickable Hotspots */}
                  {[
                    { id: "hajar-aswad", x: 235, y: 202, num: "1" },
                    { id: "multazam", x: 244, y: 174, num: "2" },
                    { id: "hijr-ismail", x: 200, y: 106, num: "3" },
                    { id: "rukun-yamani", x: 164, y: 202, num: "4" },
                    { id: "maqam-ibrahim", x: 280, y: 158, num: "5" },
                    { id: "masaa", x: 432, y: 222, num: "6" },
                  ].map((pt) => {
                    const active = selectedSpotId === pt.id;
                    return (
                      <g
                        key={pt.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedSpotId(pt.id)}
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={active ? 15 : 12}
                          fill={active ? "#e5c774" : "#0b4f3a"}
                          stroke="#ffffff"
                          strokeWidth="2.5"
                        />
                        <text
                          x={pt.x}
                          y={pt.y + 4}
                          fill={active ? "#08130f" : "#ffffff"}
                          fontSize="11"
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          {pt.num}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              ) : (
                <svg
                  viewBox="0 0 520 340"
                  className="w-full h-auto rounded-2xl bg-[#0d2b21] border border-[#d4af57]/40"
                  role="img"
                  aria-label="Denah Sketsa Masjid Nabawi"
                >
                  {/* Outer Plaza */}
                  <rect
                    x="30"
                    y="24"
                    width="340"
                    height="292"
                    rx="18"
                    fill="#143d2f"
                    stroke="#d4af57"
                    strokeWidth="2"
                  />
                  {/* North Umbrellas */}
                  <rect
                    x="55"
                    y="40"
                    width="290"
                    height="85"
                    rx="12"
                    fill="#0f513b"
                    stroke="#34d399"
                    strokeDasharray="4 4"
                    className="cursor-pointer"
                    onClick={() => setSelectedSpotId("payung-utara")}
                  />
                  <text
                    x="200"
                    y="88"
                    fill="#ecfdf5"
                    fontSize="12"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    Pelataran Payung Utara (Pintu 21 / 25 Wanita)
                  </text>

                  {/* Raudhah */}
                  <rect
                    x="145"
                    y="195"
                    width="115"
                    height="90"
                    rx="10"
                    fill="#059669"
                    stroke="#e5c774"
                    strokeWidth="2.5"
                    className="cursor-pointer"
                    onClick={() => setSelectedSpotId("raudhah")}
                  />
                  <text
                    x="202"
                    y="244"
                    fill="#ffffff"
                    fontSize="12"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    RAUDHAH
                  </text>

                  {/* Green Dome / Makam Nabi */}
                  <rect
                    x="268"
                    y="195"
                    width="82"
                    height="90"
                    rx="10"
                    fill="#0b4f3a"
                    stroke="#e5c774"
                    strokeWidth="3"
                    className="cursor-pointer"
                    onClick={() => setSelectedSpotId("makam-nabi")}
                  />
                  <text
                    x="309"
                    y="236"
                    fill="#e5c774"
                    fontSize="11"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    Kubah Hijau
                  </text>
                  <text
                    x="309"
                    y="252"
                    fill="#ffffff"
                    fontSize="10"
                    textAnchor="middle"
                  >
                    Makam Nabi ﷺ
                  </text>

                  {/* Baqi' Cemetery East */}
                  <rect
                    x="395"
                    y="130"
                    width="100"
                    height="155"
                    rx="12"
                    fill="#1f372e"
                    stroke="#e5c774"
                    strokeDasharray="5 4"
                    className="cursor-pointer"
                    onClick={() => setSelectedSpotId("baqi")}
                  />
                  <text
                    x="445"
                    y="206"
                    fill="#e5c774"
                    fontSize="11"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    Pemakaman
                  </text>
                  <text
                    x="445"
                    y="222"
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    Al-Baqi&apos;
                  </text>

                  {[
                    { id: "raudhah", x: 202, y: 205, num: "1" },
                    { id: "makam-nabi", x: 309, y: 205, num: "2" },
                    { id: "babussalam", x: 64, y: 278, num: "3" },
                    { id: "payung-utara", x: 200, y: 54, num: "4" },
                    { id: "baqi", x: 445, y: 158, num: "5" },
                  ].map((pt) => {
                    const active = selectedSpotId === pt.id;
                    return (
                      <g
                        key={pt.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedSpotId(pt.id)}
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={active ? 15 : 12}
                          fill={active ? "#e5c774" : "#0b4f3a"}
                          stroke="#ffffff"
                          strokeWidth="2.5"
                        />
                        <text
                          x={pt.x}
                          y={pt.y + 4}
                          fill={active ? "#08130f" : "#ffffff"}
                          fontSize="11"
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          {pt.num}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}

              <div className="flex flex-wrap gap-1.5">
                {activeHotspots.map((h, i) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setSelectedSpotId(h.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      activeHotspot.id === h.id
                        ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                        : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5]"
                    }`}
                  >
                    {i + 1}. {h.label.split("(")[0].trim()}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-3">
              <span className="text-xs font-bold uppercase text-[#8a6518]">
                Detail Titik Terpilih
              </span>
              <h2 className="text-xl font-bold text-[#17231e]">
                {activeHotspot.label}
              </h2>
              <p className="font-arabic text-2xl text-right text-[#0b4f3a]">
                {activeHotspot.arabic}
              </p>
              <p className="text-sm text-[#17231e] leading-relaxed">
                {activeHotspot.desc}
              </p>
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 text-xs sm:text-sm text-emerald-950">
                <strong>Tips Lapangan:</strong> {activeHotspot.tip}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 2: FAQ FIQIH DARURAT LAPANGAN */}
      {tab === "faq" ? (
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#52635c] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              placeholder="Cari masalah mendadak (mis. batal wudhu, lupa putaran, najis, badal jumrah)..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#e5e0d5] text-sm"
            />
          </div>

          <div className="space-y-3.5">
            {filteredFaq.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-2.5"
              >
                <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#f6ecd2] text-[#7a5811]">
                  {item.category}
                </span>
                <h3 className="font-bold text-base text-[#17231e]">
                  {item.question}
                </h3>
                <p className="text-sm font-bold text-[#0b4f3a] bg-emerald-50/70 border border-emerald-200 p-3 rounded-xl">
                  Solusi Cepat: {item.shortAnswer}
                </p>
                <p className="text-xs sm:text-sm text-[#52635c] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 3: PANDUAN KHUSUS MUSLIMAH (FIQIH HAID) */}
      {tab === "muslimah" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-2">
            <p className="text-xs font-bold uppercase text-[#52635c]">
              Pilih Situasi yang Dialami:
            </p>
            {MUSLIMAH_HAID_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedScenarioId(sc.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
                  activeScenario.id === sc.id
                    ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                    : "bg-white text-[#17231e] border-[#e5e0d5] hover:border-[#0b4f3a]"
                }`}
              >
                <p className="font-bold text-sm">{sc.stage}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
              <Heart className="w-3.5 h-3.5" /> Panduan Muslimah
            </div>
            <h2 className="text-xl font-extrabold text-[#0b4f3a]">
              {activeScenario.rulingTitle}
            </h2>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase text-emerald-800">
                ✓ Yang Tetap Boleh / Wajib Dikerjakan:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#17231e]">
                {activeScenario.allowed.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase text-amber-800">
                ⏸ Yang Ditunda / Diringankan:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#52635c]">
                {activeScenario.postponedOrWaived.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#f6ecd2]/70 border border-[#e5c774] rounded-2xl p-4 text-xs sm:text-sm text-[#6e5010]">
              <strong>Catatan Penenang:</strong> {activeScenario.advice}
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 4: GLOSARIUM ISTILAH HAJI & UMROH */}
      {tab === "glosarium" ? (
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#52635c] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={glossSearch}
              onChange={(e) => setGlossSearch(e.target.value)}
              placeholder="Cari istilah (mis. Idhtiba, Raml, Multazam, Nafar, Tahallul, Mabit)..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#e5e0d5] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredGlossary.map((g) => (
              <div
                key={g.term}
                className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-base text-[#0b4f3a]">
                    {g.term}
                  </h3>
                  <span className="font-arabic text-lg text-[#8a6518]">
                    {g.arabic}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#52635c] leading-relaxed">
                  {g.meaning}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 5: TIMELINE HAJI (8-13 DZULHIJJAH) & COUNTER JUMRAH */}
      {tab === "jumrah" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Counter Kerikil Muzdalifah */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-[#e5e0d5] p-5 space-y-4 text-center">
              <h2 className="font-bold text-base text-[#17231e] flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5 text-[#c89b3c]" />
                Counter Pungut Kerikil Muzdalifah
              </h2>
              <div className="flex justify-center gap-1.5 text-xs">
                {([7, 49, 70] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setPebbleTarget(t);
                      setPebbleCount(0);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
                      pebbleTarget === t
                        ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                        : "bg-[#faf8f3] border-[#e5e0d5] text-[#52635c]"
                    }`}
                  >
                    {t === 7 ? "7 (Aqabah)" : t === 49 ? "49 (Nafar Awal)" : "70 (Nafar Tsani)"}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  setPebbleCount((c) => Math.min(pebbleTarget, c + 1))
                }
                className="w-40 h-40 mx-auto rounded-full haramain-pattern border-4 border-[#e5c774] text-white flex flex-col items-center justify-center active:scale-95 transition-transform cursor-pointer"
              >
                <span className="text-4xl font-mono font-extrabold">
                  {pebbleCount}
                </span>
                <span className="text-xs text-[#e5c774]">
                  dari {pebbleTarget} kerikil
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPebbleCount(0)}
                className="inline-flex items-center gap-1 text-xs font-bold text-red-600 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Kerikil
              </button>
            </div>

            {/* Counter Lempar Jumrah 3 Tiang */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#e5e0d5] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#0b4f3a]" />
                  Counter Lempar Jumrah (7 Kerikil / Tiang)
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setJumrahCounts({ ula: 0, wustha: 0, aqabah: 0 })
                  }
                  className="text-xs font-bold text-red-600 cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["ula", "1. Jumrah Ula"],
                    ["wustha", "2. Jumrah Wustha"],
                    ["aqabah", "3. Jumrah Aqabah"],
                  ] as const
                ).map(([key, lbl]) => {
                  const done = jumrahCounts[key] >= 7;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActivePillar(key)}
                      className={`p-3 rounded-xl border text-center cursor-pointer ${
                        activePillar === key
                          ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                          : done
                            ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                            : "bg-[#faf8f3] border-[#e5e0d5] text-[#17231e]"
                      }`}
                    >
                      <span className="text-xs font-bold block">{lbl}</span>
                      <span className="text-lg font-mono font-extrabold">
                        {jumrahCounts[key]}/7
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={throwPebble}
                disabled={jumrahCounts[activePillar] >= 7}
                className="w-full py-5 rounded-2xl bg-[#c89b3c] hover:bg-[#b5892f] text-white font-extrabold text-base shadow-md active:scale-98 transition-transform cursor-pointer disabled:bg-emerald-600"
              >
                {jumrahCounts[activePillar] >= 7 ? (
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" /> Selesai 7 Lemparan di
                    Tiang Ini!
                  </span>
                ) : (
                  <span>
                    Ketuk Lemparan ke-{jumrahCounts[activePillar] + 1} —{" "}
                    &ldquo;Bismillahi Allahu Akbar&rdquo;
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* 8-13 Dzulhijjah Timeline */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#17231e] flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-[#0b4f3a]" />
              Timeline Puncak Ibadah Haji (8 – 13 Dzulhijjah)
            </h2>
            <div className="space-y-3">
              {HAJJ_TIMELINE_DAYS.map((d) => (
                <div
                  key={d.day}
                  className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#0b4f3a] text-white text-xs font-bold">
                        {d.day}
                      </span>
                      <h3 className="font-bold text-base text-[#17231e]">
                        {d.name}
                      </h3>
                    </div>
                    <span className="text-xs font-bold text-[#8a6518]">
                      {d.location}
                    </span>
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-[#52635c]">
                    {d.tasks.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 6: ATURAN KEAMANAN ASKAR, SUNNAH JUMAT & PUASA TARWIYAH/ARAFAH */}
      {tab === "aturan" ? (
        <div className="space-y-6">
          {/* Aturan Askar & Larangan Masjid */}
          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-bold text-[#17231e] flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-600" />
                Aturan Keamanan Askar &amp; Larangan di Masjidil Haram / Nabawi
              </h2>
              <p className="text-xs sm:text-sm text-[#52635c]">
                Pahami agar barang tidak disita petugas dan ibadah berjalan
                aman tanpa kendala keamanan di Arab Saudi.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {ASKAR_SECURITY_RULES.map((rule) => (
                <div
                  key={rule.id}
                  className={`rounded-2xl border p-4 space-y-1.5 ${
                    rule.severity === "larangan"
                      ? "bg-red-50/70 border-red-200"
                      : "bg-amber-50/70 border-amber-200"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        rule.severity === "larangan"
                          ? "text-red-600"
                          : "text-amber-700"
                      }`}
                    />
                    <h3 className="font-bold text-sm text-[#17231e]">
                      {rule.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#52635c] leading-relaxed pl-6">
                    {rule.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Cek Barang Aman Saat Ihram (Bebas Parfum/Wewangian) */}
          <section className="bg-white rounded-3xl border border-[#e5e0d5] p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#17231e] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#0b4f3a]" />
                Cek Barang Harian Saat Ihram (Boleh / Dilarang)
              </h2>
              <p className="text-xs sm:text-sm text-[#52635c]">
                Cari cepat status sabun, lip balm, sunscreen, tisu basah, minyak
                angin, odol, atau masker saat sedang ber-Ihram.
              </p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#52635c] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={ihramProdSearch}
                onChange={(e) => setIhramProdSearch(e.target.value)}
                placeholder="Cari barang (mis. sabun, tisu, lip balm, minyak angin, masker, odol)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredIhramProducts.map((p) => (
                <div
                  key={p.id}
                  className={`rounded-2xl border p-4 space-y-1.5 ${
                    p.status === "dilarang"
                      ? "bg-red-50/70 border-red-200"
                      : p.status === "hati-hati"
                        ? "bg-amber-50/70 border-amber-200"
                        : "bg-emerald-50/60 border-emerald-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm text-[#17231e]">
                      {p.item}
                    </h3>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                        p.status === "dilarang"
                          ? "bg-red-600 text-white"
                          : p.status === "hati-hati"
                            ? "bg-amber-500 text-white"
                            : "bg-[#0b4f3a] text-white"
                      }`}
                    >
                      {p.verdict}
                    </span>
                  </div>
                  <p className="text-xs text-[#52635c] leading-relaxed">
                    {p.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Ceklis Sunnah Hari Jumat di Haramain */}
          <section className="bg-white rounded-3xl border border-[#e5e0d5] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#17231e] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#c89b3c]" />
                  Ceklis Sunnah Hari Jumat di Haramain
                </h2>
                <p className="text-xs text-[#52635c]">
                  Selesai: <strong>{fridayChecks.length}</strong> /{" "}
                  {FRIDAY_SUNNAH_HARAMAIN.length} amalan
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFridayChecks([]);
                  try {
                    localStorage.setItem("manasik_friday_sunnah_v1", "[]");
                  } catch {}
                }}
                className="text-xs font-bold text-[#0b4f3a] underline cursor-pointer"
              >
                Reset Ceklis
              </button>
            </div>
            <div className="space-y-2">
              {FRIDAY_SUNNAH_HARAMAIN.map((item) => {
                const checked = fridayChecks.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer ${
                      checked
                        ? "bg-emerald-50 border-emerald-300"
                        : "bg-[#faf8f3] border-[#e5e0d5]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFridayCheck(item.id)}
                      className="w-5 h-5 mt-0.5 accent-[#0b4f3a] shrink-0"
                    />
                    <span
                      className={`text-xs sm:text-sm font-medium ${
                        checked
                          ? "line-through text-[#52635c]"
                          : "text-[#17231e]"
                      }`}
                    >
                      {item.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Panduan Puasa Sunnah Tarwiyah & Arafah */}
          <section className="bg-white rounded-3xl border border-[#e5e0d5] p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#17231e] flex items-center gap-2">
              <MoonStar className="w-5 h-5 text-[#0b4f3a]" />
              Panduan Puasa Sunnah Tarwiyah &amp; Arafah
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#faf8f3] rounded-2xl border border-[#e5e0d5] p-4 space-y-1.5">
                <h3 className="font-bold text-sm text-[#0b4f3a]">
                  {SUNNAH_FASTING_ARAFAT.tarwiyah.title}
                </h3>
                <p className="text-xs text-[#17231e]">
                  {SUNNAH_FASTING_ARAFAT.tarwiyah.who}
                </p>
                <p className="text-xs text-[#52635c]">
                  {SUNNAH_FASTING_ARAFAT.tarwiyah.note}
                </p>
              </div>
              <div className="bg-[#faf8f3] rounded-2xl border border-[#e5e0d5] p-4 space-y-1.5">
                <h3 className="font-bold text-sm text-[#0b4f3a]">
                  {SUNNAH_FASTING_ARAFAT.arafah.title}
                </h3>
                <p className="text-xs text-[#17231e]">
                  {SUNNAH_FASTING_ARAFAT.arafah.who}
                </p>
                <p className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 p-2.5 rounded-xl">
                  {SUNNAH_FASTING_ARAFAT.arafah.pilgrimRule}
                </p>
              </div>
            </div>
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 text-xs sm:text-sm text-emerald-950 leading-relaxed">
              {SUNNAH_FASTING_ARAFAT.dateDifference}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

export default function PanduanPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-[#52635c]">
          Memuat panduan fiqih &amp; denah...
        </div>
      }
    >
      <PanduanContent />
    </Suspense>
  );
}
