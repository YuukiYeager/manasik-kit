"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BookHeart,
  Briefcase,
  Bus,
  Camera,
  Check,
  Clock,
  Copy,
  Gift,
  HeartPulse,
  Luggage,
  MessageCircle,
  Pill,
  Play,
  Plus,
  Send,
  Square,
  Tag,
  Trash2,
  Users,
  Volume2,
  Wallet,
} from "lucide-react";
import { FIRST_AID_MEDICAL_CARDS } from "@/data/haramain";
import { BUS_TRAVEL_PLAYLIST } from "@/data/ibadah";
import { playSpeech, stopSpeech } from "@/lib/audio";
import HubSubNav from "@/components/HubSubNav";

interface ExpenseItem {
  id: string;
  label: string;
  category: string;
  sar: number;
  date: string;
}

interface GiftItem {
  id: string;
  recipient: string;
  item: string;
  weightKg: number;
  bought: boolean;
}

interface MedicineItem {
  id: string;
  name: string;
  wibTime: string;
  dosage: string;
  takenToday: boolean;
}

interface JournalEntry {
  id: string;
  date: string;
  location: string;
  note: string;
  photoDataUrl?: string | null;
}

const SAUDI_PHARMACY_GUIDE = [
  {
    id: "ph-blister",
    issue: "Kaki Lecet / Melepuh (Sa'i / Jalan Mina)",
    tip: "Cuci dengan air bersih, JANGAN pecahkan lepuhan, tempel plester lepuh (hydrocolloid), dan pakai kaos kaki lembut.",
    ar: "أُرِيدُ لَصْقَاتٍ لِتَقَرُّحَاتِ القَدَمِ (بْلِسْتَر) مِنْ فَضْلِك",
    latin: "Uriidu lashqaatin litaqarruhaatil qadami (blister) min fadhlik",
    askId: "Minta plester khusus kaki lecet / melepuh.",
  },
  {
    id: "ph-lips",
    issue: "Bibir Pecah-Pecah / Mimisan Udara Kering",
    tip: "Oleskan Vaseline / petroleum jelly TANPA parfum (aman saat Ihram). Jika mimisan, tundukkan kepala sedikit (jangan mendongak) & jepit pangkal hidung 5–10 menit.",
    ar: "أُرِيدُ فَازْلِين بِدُونِ عِطْر لِلشَّفَاه",
    latin: "Uriidu Faazliin biduuni 'ithr lisy-syafaah",
    askId: "Minta Vaseline / pelembap bibir tanpa parfum.",
  },
  {
    id: "ph-cough",
    issue: "Batuk Kering / Tenggorokan Gatal (AC & Debu)",
    tip: "Minum air hangat + madu, hindari air Zamzam terlalu dingin, gunakan masker saat di luar ihram (pria).",
    ar: "عِنْدِي سُعَالٌ جَافّ وَالْتِهَابُ حَلْق، أُرِيدُ دَوَاءً لِلسُّعَال",
    latin: "'Indii su'aalun jaaff waltihaabu halq, uriidu dawaa-an lis-su'aal",
    askId: "Saya batuk kering & radang tenggorokan, minta obat batuk / lozenges.",
  },
  {
    id: "ph-muscle",
    issue: "Kram Betis / Nyeri Lutut & Otot Pegal",
    tip: "Rendam kaki air hangat di hotel, pijat lembut, perbanyak elektrolit/air putih, dan oles salep pereda nyeri otot.",
    ar: "عِنْدِي أَلَمٌ فِي العَضَلَاتِ وَالرُّكْبَة، أُرِيدُ كْرِيم مُسَكِّن لِلأَلَم",
    latin: "'Indii alamun fil 'adhalaati war-rukbah, uriidu kriim musakkin lil-alam",
    askId: "Otot & lutut saya nyeri, minta krim/salep pereda nyeri otot.",
  },
  {
    id: "ph-diarrhea",
    issue: "Diare / Sakit Perut & Dehidrasi (Oralit)",
    tip: "Segera minum larutan oralit (ORS) setiap habis buang air agar tidak lemas, hindari makanan pedas & es.",
    ar: "عِنْدِي إِسْهَال، أُرِيدُ مَحْلُول جَفَاف (أُورَالِيت) وَدَوَاءً لِلْإِسْهَال",
    latin: "'Indii ishaal, uriidu mahluul jafaaf (ORS) wa dawaa-an lil-ishaal",
    askId: "Saya diare, minta cairan oralit (ORS) dan obat diare.",
  },
];

function speakArabic(text: string) {
  void playSpeech(text, "ar", { style: "chat" });
}

function convertWibToSaudi(wibHHMM: string): string {
  const parts = wibHHMM.split(":").map(Number);
  if (parts.length !== 2 || !Number.isFinite(parts[0]) || !Number.isFinite(parts[1])) {
    return "-";
  }
  const totalMins = (parts[0] * 60 + parts[1] - 4 * 60 + 24 * 60) % (24 * 60);
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} WAS`;
}

async function compressJournalPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 520 / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.6));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function PerjalananContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const [tab, setTab] = useState<
    "budget" | "bagasi" | "kesehatan" | "jurnal" | "bus" | "keluarga"
  >(
    initialTab === "bagasi" ||
      initialTab === "kesehatan" ||
      initialTab === "jurnal" ||
      initialTab === "bus" ||
      initialTab === "keluarga"
      ? initialTab
      : "budget"
  );
  const [playlistActiveIdx, setPlaylistActiveIdx] = useState<number | null>(
    null
  );
  const [busAudioRate, setBusAudioRate] = useState<1 | 0.75>(1);

  // 1. Budget, Bargain & Group Split Bill
  const [sarRate, setSarRate] = useState(4300);
  const [totalBudgetSar, setTotalBudgetSar] = useState(1500);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [expLabel, setExpLabel] = useState("");
  const [expCat, setExpCat] = useState("Oleh-oleh & Kurma");
  const [expSar, setExpSar] = useState("");
  const [askingPriceSar, setAskingPriceSar] = useState("100");
  const [splitTitle, setSplitTitle] = useState("Makan Al-Baik / Taksi Bareng");
  const [splitTotalSar, setSplitTotalSar] = useState("120");
  const [splitPeople, setSplitPeople] = useState("4");

  // 2. Gifts & Luggage
  const [gifts, setGifts] = useState<GiftItem[]>([]);
  const [giftRec, setGiftRec] = useState("");
  const [giftName, setGiftName] = useState("");
  const [giftWeight, setGiftWeight] = useState("1");
  const [baseLuggageKg, setBaseLuggageKg] = useState(12);
  const [baggageLimitKg, setBaggageLimitKg] = useState(23);

  // 3. Medicines & First Aid
  const [meds, setMeds] = useState<MedicineItem[]>([]);
  const [medName, setMedName] = useState("");
  const [medTime, setMedTime] = useState("07:00");
  const [medDosage, setMedDosage] = useState("1 tablet sesudah makan");

  // 4. Travel Journal
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [jLocation, setJLocation] = useState("Masjidil Haram, Makkah");
  const [jNote, setJNote] = useState("");
  const [jPhoto, setJPhoto] = useState<string | null>(null);
  const [journalCopied, setJournalCopied] = useState(false);

  // 5. Family Safe Update, Dual Clock & WA Farewell / Return Templates
  const [now, setNow] = useState<Date>(() => new Date());
  const [familyPhone, setFamilyPhone] = useState("");
  const [familyCity, setFamilyCity] = useState("Makkah Al-Mukarramah");
  const [familyActivity, setFamilyActivity] = useState(
    "baru selesai sholat berjamaah & berdoa di Masjidil Haram"
  );
  const [pilgrimSenderName, setPilgrimSenderName] = useState("");
  const [farewellMode, setFarewellMode] = useState<"berangkat" | "pulang">(
    "berangkat"
  );
  const [farewellCopied, setFarewellCopied] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    try {
      const r = localStorage.getItem("manasik_sar_rate");
      if (r && Number(r) > 1000) setSarRate(Number(r));
      const ex = localStorage.getItem("manasik_expenses");
      if (ex) setExpenses(JSON.parse(ex));
      const bd = localStorage.getItem("manasik_budget_sar");
      if (bd) setTotalBudgetSar(Number(bd) || 1500);
      const gf = localStorage.getItem("manasik_gifts");
      if (gf) setGifts(JSON.parse(gf));
      const md = localStorage.getItem("manasik_meds");
      if (md) setMeds(JSON.parse(md));
      const jr = localStorage.getItem("manasik_journal");
      if (jr) setEntries(JSON.parse(jr));
      const fp = localStorage.getItem("manasik_family_phone");
      if (fp) setFamilyPhone(fp);
    } catch {}

    // Auto-sync live SAR -> IDR rate
    fetch("/api/rates")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        const sar = d?.rates?.SAR;
        if (typeof sar === "number" && sar > 1000) {
          setSarRate(sar);
          try {
            localStorage.setItem("manasik_sar_rate", String(sar));
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  const persist = (key: string, val: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  };

  // Expense handlers
  const addExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const sar = parseFloat(expSar);
    if (!expLabel.trim() || !Number.isFinite(sar) || sar <= 0) return;
    const next = [
      {
        id: `exp-${Date.now()}`,
        label: expLabel.trim(),
        category: expCat,
        sar,
        date: new Date().toLocaleDateString("id-ID"),
      },
      ...expenses,
    ];
    setExpenses(next);
    persist("manasik_expenses", next);
    setExpLabel("");
    setExpSar("");
  };

  const spentSar = expenses.reduce((sum, x) => sum + x.sar, 0);
  const remainSar = totalBudgetSar - spentSar;
  const askingNum = Math.max(0, parseFloat(askingPriceSar) || 0);
  const splitTotalNum = Math.max(0, parseFloat(splitTotalSar) || 0);
  const splitPeopleNum = Math.max(1, parseInt(splitPeople, 10) || 1);
  const splitPerPersonSar = splitTotalNum / splitPeopleNum;
  const splitPerPersonIdr = Math.round(splitPerPersonSar * sarRate);
  const splitWaText = `Patungan ${splitTitle || "Rombongan"}\nTotal: ${splitTotalNum} SAR (Rp ${Math.round(splitTotalNum * sarRate).toLocaleString("id-ID")})\nDibagi ${splitPeopleNum} orang = ${splitPerPersonSar.toFixed(1)} SAR / orang (≈ Rp ${splitPerPersonIdr.toLocaleString("id-ID")}).`;

  // Gifts & Luggage calculations
  const addGift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!giftRec.trim() || !giftName.trim()) return;
    const next = [
      {
        id: `g-${Date.now()}`,
        recipient: giftRec.trim(),
        item: giftName.trim(),
        weightKg: Math.max(0.1, parseFloat(giftWeight) || 0.5),
        bought: false,
      },
      ...gifts,
    ];
    setGifts(next);
    persist("manasik_gifts", next);
    setGiftRec("");
    setGiftName("");
  };

  const giftTotalKg = gifts
    .filter((g) => g.bought)
    .reduce((sum, g) => sum + g.weightKg, 0);
  const estimatedSuitcaseKg = Number((baseLuggageKg + giftTotalKg).toFixed(1));
  const isOverweight = estimatedSuitcaseKg > baggageLimitKg;

  // Medicine handlers
  const addMed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName.trim()) return;
    const next = [
      {
        id: `med-${Date.now()}`,
        name: medName.trim(),
        wibTime: medTime,
        dosage: medDosage.trim(),
        takenToday: false,
      },
      ...meds,
    ];
    setMeds(next);
    persist("manasik_meds", next);
    setMedName("");
  };

  // Journal handlers
  const addJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jNote.trim()) return;
    const next = [
      {
        id: `jrn-${Date.now()}`,
        date: new Date().toLocaleString("id-ID"),
        location: jLocation.trim(),
        note: jNote.trim(),
        photoDataUrl: jPhoto,
      },
      ...entries,
    ].slice(0, 20);
    setEntries(next);
    persist("manasik_journal", next);
    setJNote("");
    setJPhoto(null);
  };

  const formatZoneClock = (tz: string) => {
    try {
      return new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: tz,
      }).format(now);
    } catch {
      return "--:--:--";
    }
  };

  const wibHour = Number(
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hour12: false,
      timeZone: "Asia/Jakarta",
    }).format(now)
  );
  const callAdvice =
    wibHour >= 6 && wibHour <= 21
      ? "Waktu cocok untuk menelepon keluarga di Indonesia."
      : "Di Indonesia sedang larut malam / subuh — sebaiknya kirim pesan WA dulu.";

  const waFamilyDigits = familyPhone.replace(/[^0-9]/g, "");
  const safeUpdateText = `Assalamu'alaikum keluarga di rumah 🤲\nAlhamdulillah saya dalam keadaan sehat dan aman di ${familyCity}.\nSaat ini saya ${familyActivity}.\nMohon doanya agar ibadah lancar & mabrur.`;
  const waSafeUrl = `https://wa.me/${waFamilyDigits}?text=${encodeURIComponent(
    safeUpdateText
  )}`;

  const farewellText =
    farewellMode === "berangkat"
      ? `Assalamu'alaikum warahmatullahi wabarakatuh 🕋\n\nDengan memohon ridha Allah SWT, saya ${
          pilgrimSenderName.trim() || "(Nama Anda)"
        } memohon doa restu dan dibukakan pintu maaf lahir batin, insya Allah akan berangkat menunaikan ibadah ke Tanah Suci.\n\nJika ada titipan doa yang ingin dipanjatkan di depan Ka'bah / Raudhah, silakan balas pesan ini. Semoga Allah memanggil kita semua ke Baitullah dalam keadaan sehat & berkah. Aamiin 🤲`
      : `Assalamu'alaikum warahmatullahi wabarakatuh 🤲\n\nAlhamdulillah, saya ${
          pilgrimSenderName.trim() || "(Nama Anda)"
        } telah tiba kembali dengan selamat di tanah air setelah menunaikan ibadah di Tanah Suci.\n\nTerima kasih atas segala doa dan dukungannya selama perjalanan. Semoga Allah menerima ibadah kita dan menjadikannya Haji/Umroh yang mabrur serta menyegerakan saudara-saudara semua menyusul ke Baitullah. Aamiin.`;

  const playBusPlaylistFrom = (startIdx: number) => {
    if (startIdx >= BUS_TRAVEL_PLAYLIST.length) {
      setPlaylistActiveIdx(null);
      return;
    }
    const track = BUS_TRAVEL_PLAYLIST[startIdx];
    setPlaylistActiveIdx(startIdx);
    void playSpeech(track.arabic, "ar", {
      rate: busAudioRate,
      loop: false,
      onEnd: () => {
        setPlaylistActiveIdx((cur) => {
          if (cur === startIdx) {
            const nextIdx = startIdx + 1;
            if (nextIdx < BUS_TRAVEL_PLAYLIST.length) {
              setTimeout(() => playBusPlaylistFrom(nextIdx), 500);
              return nextIdx;
            }
            return null;
          }
          return cur;
        });
      },
    });
  };

  return (
    <div className="space-y-5">
      <HubSubNav group="alat" />
      <div>
        <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
          <Briefcase className="w-6 h-6 text-[#0b4f3a]" />
          Perjalanan, Budget, Obat &amp; Jurnal
        </h1>
        <p className="text-sm text-[#52635c]">
          Kelola budget belanja &amp; tawar-menawar, berat koper oleh-oleh,
          jadwal obat lansia + P3K Arab, jurnal ibadah, dan kabar aman keluarga.
        </p>
      </div>

      {/* Scrollable Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar bg-white p-1.5 rounded-2xl border border-[#e5e0d5]">
        {[
          { id: "budget", label: "Budget & Tawar", icon: Wallet },
          { id: "bagasi", label: "Oleh-oleh & Bagasi", icon: Luggage },
          { id: "kesehatan", label: "Obat & P3K Arab", icon: HeartPulse },
          { id: "jurnal", label: "Jurnal Ibadah", icon: BookHeart },
          { id: "bus", label: "Audio Bus & Safar", icon: Bus },
          { id: "keluarga", label: "Kabar Aman & Jam", icon: Clock },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setTab(
                  item.id as
                    | "budget"
                    | "bagasi"
                    | "kesehatan"
                    | "jurnal"
                    | "bus"
                    | "keluarga"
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

      {/* TAB 1: BUDGET & KALKULATOR TAWAR-MENAWAR */}
      {tab === "budget" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Bargain Calculator */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-4">
              <div>
                <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                  <Tag className="w-5 h-5 text-[#c89b3c]" />
                  Kalkulator Tawar-Menawar + Suara Arab
                </h2>
                <p className="text-xs text-[#52635c] mt-0.5">
                  Masukkan harga awal dari pedagang pasar Saudi untuk melihat
                  saran harga tawar wajar.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#52635c]">
                  Harga Pedagang (SAR):
                </span>
                <input
                  type="number"
                  value={askingPriceSar}
                  onChange={(e) => setAskingPriceSar(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] font-mono font-bold text-lg"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { pct: 0.6, label: "Tawar Awal (60%)" },
                  { pct: 0.7, label: "Target (70%)" },
                  { pct: 0.8, label: "Maksimal (80%)" },
                ].map((tier) => {
                  const valSar = Math.round(askingNum * tier.pct);
                  return (
                    <div
                      key={tier.label}
                      className="rounded-xl bg-[#faf8f3] border border-[#e5e0d5] p-2.5"
                    >
                      <span className="text-[10px] font-bold text-[#52635c] block">
                        {tier.label}
                      </span>
                      <span className="text-base font-mono font-extrabold text-[#0b4f3a] block mt-0.5">
                        {valSar} SAR
                      </span>
                      <span className="text-[10px] text-[#8a6518]">
                        Rp {(valSar * sarRate).toLocaleString("id-ID")}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="bg-emerald-50/70 rounded-xl p-3.5 border border-emerald-200 space-y-2">
                <p className="font-arabic text-xl text-right text-[#17231e]">
                  مُمْكِنْ تَخْفِيضٌ قَلِيلًا؟ كَمْ آخِرُ سِعْر؟
                </p>
                <p className="text-xs italic text-[#0b4f3a]">
                  Mumkin takhfiidhun qaliilan? Kam aakhiru si&apos;r? (Bisa
                  kurang sedikit? Berapa harga pas terakhir?)
                </p>
                <button
                  type="button"
                  onClick={() =>
                    speakArabic("ممكن تخفيض قليلا؟ كم آخر سعر؟")
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Putar Suara Tawar Arab
                </button>
              </div>
            </div>

            {/* Add Expense Form */}
            <form
              onSubmit={addExpense}
              className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3"
            >
              <h3 className="font-bold text-base text-[#17231e]">
                Catat Pengeluaran Baru
              </h3>
              <input
                type="text"
                required
                value={expLabel}
                onChange={(e) => setExpLabel(e.target.value)}
                placeholder="Contoh: Kurma Ajwa 2 kg / Al Baik / Taksi Quba"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={expCat}
                  onChange={(e) => setExpCat(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs font-semibold"
                >
                  <option>Oleh-oleh &amp; Kurma</option>
                  <option>Makan &amp; Minum</option>
                  <option>Taksi &amp; Transportasi</option>
                  <option>Sedekah / Infak</option>
                  <option>Obat &amp; Lainnya</option>
                </select>
                <input
                  type="number"
                  required
                  step="0.5"
                  value={expSar}
                  onChange={(e) => setExpSar(e.target.value)}
                  placeholder="Nominal (SAR)"
                  className="px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm font-mono font-bold"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0b4f3a] text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Tambah Pengeluaran
              </button>
            </form>

            {/* Kalkulator Patungan / Split Bill Rombongan */}
            <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
              <h3 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#0b4f3a]" />
                Kalkulator Patungan / Split Bill Rombongan
              </h3>
              <input
                type="text"
                value={splitTitle}
                onChange={(e) => setSplitTitle(e.target.value)}
                placeholder="Keperluan (mis. Makan Al-Baik / Sewa GMC)"
                className="w-full px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs"
              />
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div>
                  <label className="font-bold text-[#52635c] block mb-1">
                    Total Tagihan (SAR)
                  </label>
                  <input
                    type="number"
                    value={splitTotalSar}
                    onChange={(e) => setSplitTotalSar(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#52635c] block mb-1">
                    Jumlah Orang
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={splitPeople}
                    onChange={(e) => setSplitPeople(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] font-mono font-bold"
                  />
                </div>
              </div>
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-[#52635c] block">
                    Per Orang:
                  </span>
                  <span className="text-lg font-mono font-extrabold text-[#0b4f3a]">
                    {splitPerPersonSar.toFixed(1)} SAR
                  </span>
                  <span className="text-xs font-bold text-[#8a6518] block">
                    ≈ Rp {splitPerPersonIdr.toLocaleString("id-ID")}
                  </span>
                </div>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(splitWaText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  Bagikan WA
                </a>
              </div>
            </div>
          </div>

          {/* Budget Overview & Expense List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-base text-[#17231e]">
                  Ringkasan Budget Belanja
                </h2>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-[#52635c] font-semibold">
                    Budget (SAR):
                  </span>
                  <input
                    type="number"
                    value={totalBudgetSar}
                    onChange={(e) => {
                      const v = Math.max(1, Number(e.target.value) || 0);
                      setTotalBudgetSar(v);
                      persist("manasik_budget_sar", v);
                    }}
                    className="w-24 px-2 py-1 rounded-lg border border-[#e5e0d5] bg-[#faf8f3] font-mono font-bold text-right"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#faf8f3] p-3.5 border border-[#e5e0d5]">
                  <span className="text-xs text-[#52635c] block">Terpakai</span>
                  <span className="text-xl font-mono font-extrabold text-[#17231e]">
                    {spentSar.toLocaleString("id-ID")} SAR
                  </span>
                  <span className="text-xs text-[#8a6518] block">
                    ≈ Rp {(spentSar * sarRate).toLocaleString("id-ID")}
                  </span>
                </div>
                <div
                  className={`rounded-xl p-3.5 border ${
                    remainSar < 0
                      ? "bg-red-50 border-red-300"
                      : "bg-emerald-50/70 border-emerald-200"
                  }`}
                >
                  <span className="text-xs text-[#52635c] block">Sisa Budget</span>
                  <span
                    className={`text-xl font-mono font-extrabold ${
                      remainSar < 0 ? "text-red-700" : "text-[#0b4f3a]"
                    }`}
                  >
                    {remainSar.toLocaleString("id-ID")} SAR
                  </span>
                  <span className="text-xs text-[#52635c] block">
                    ≈ Rp {(remainSar * sarRate).toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#e5e0d5] divide-y divide-[#f0ece3]">
              {expenses.length === 0 ? (
                <p className="p-6 text-center text-sm text-[#52635c]">
                  Belum ada catatan pengeluaran. Mulai catat belanjaan Anda agar
                  budget Riyal tetap terkontrol!
                </p>
              ) : (
                expenses.map((ex) => (
                  <div
                    key={ex.id}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-sm text-[#17231e]">
                        {ex.label}
                      </p>
                      <p className="text-xs text-[#52635c]">
                        {ex.category} • {ex.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="font-mono font-bold text-sm text-[#0b4f3a]">
                          {ex.sar} SAR
                        </p>
                        <p className="text-[11px] text-[#8a6518]">
                          Rp {(ex.sar * sarRate).toLocaleString("id-ID")}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = expenses.filter((x) => x.id !== ex.id);
                          setExpenses(next);
                          persist("manasik_expenses", next);
                        }}
                        className="p-1.5 text-[#52635c] hover:text-red-600 cursor-pointer"
                        aria-label="Hapus pengeluaran"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 2: OLEH-OLEH & KALKULATOR BERAT BAGASI */}
      {tab === "bagasi" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3.5">
              <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <Luggage className="w-5 h-5 text-[#0b4f3a]" />
                Kalkulator Berat Koper &amp; Bagasi
              </h2>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold text-[#52635c] block mb-1">
                    Berat Pakaian &amp; Koper (kg)
                  </label>
                  <input
                    type="number"
                    value={baseLuggageKg}
                    onChange={(e) =>
                      setBaseLuggageKg(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#52635c] block mb-1">
                    Batas Bagasi Maskapai (kg)
                  </label>
                  <select
                    value={baggageLimitKg}
                    onChange={(e) => setBaggageLimitKg(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] font-mono font-bold"
                  >
                    <option value={20}>20 kg</option>
                    <option value={23}>23 kg (Standar)</option>
                    <option value={30}>30 kg (Umroh/Haji)</option>
                    <option value={32}>32 kg</option>
                  </select>
                </div>
              </div>

              <div
                className={`rounded-2xl p-4 border ${
                  isOverweight
                    ? "bg-red-50 border-red-300 text-red-900"
                    : "bg-emerald-50/70 border-emerald-200 text-emerald-950"
                }`}
              >
                <p className="text-xs font-bold">
                  Estimasi Berat Koper Tercatat:
                </p>
                <p className="text-2xl font-mono font-extrabold mt-0.5">
                  {estimatedSuitcaseKg} kg / {baggageLimitKg} kg
                </p>
                <p className="text-xs mt-1">
                  {isOverweight
                    ? `⚠️ Kelebihan ${(estimatedSuitcaseKg - baggageLimitKg).toFixed(1)} kg! Pindahkan sebagian ke tas kabin (maks 7 kg).`
                    : `✓ Masih aman (sisa ${(baggageLimitKg - estimatedSuitcaseKg).toFixed(1)} kg). Galon Zamzam 5L umumnya gratis di luar jatah bagasi utama.`}
                </p>
              </div>
            </div>

            <form
              onSubmit={addGift}
              className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3"
            >
              <h3 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#c89b3c]" />
                Tambah Daftar Oleh-oleh
              </h3>
              <input
                type="text"
                required
                value={giftRec}
                onChange={(e) => setGiftRec(e.target.value)}
                placeholder="Untuk siapa (mis. Ibu, Tetangga RT, Kantor)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={giftName}
                  onChange={(e) => setGiftName(e.target.value)}
                  placeholder="Barang (Kurma Ajwa)"
                  className="col-span-2 px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
                />
                <input
                  type="number"
                  step="0.2"
                  value={giftWeight}
                  onChange={(e) => setGiftWeight(e.target.value)}
                  placeholder="kg"
                  className="px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm font-mono font-bold"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0b4f3a] text-white font-bold text-sm cursor-pointer"
              >
                Tambah ke Daftar
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e5e0d5] divide-y divide-[#f0ece3] h-fit">
            <div className="p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#17231e]">
                Daftar Titipan Oleh-oleh ({gifts.filter((g) => g.bought).length}
                /{gifts.length} terbeli • {giftTotalKg.toFixed(1)} kg)
              </h3>
            </div>
            {gifts.length === 0 ? (
              <p className="p-6 text-center text-sm text-[#52635c]">
                Belum ada daftar oleh-oleh. Centang barang yang sudah dibeli
                untuk otomatis menghitung estimasi berat koper Anda.
              </p>
            ) : (
              gifts.map((g) => (
                <div
                  key={g.id}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <label className="flex items-center gap-3 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={g.bought}
                      onChange={() => {
                        const next = gifts.map((x) =>
                          x.id === g.id ? { ...x, bought: !x.bought } : x
                        );
                        setGifts(next);
                        persist("manasik_gifts", next);
                      }}
                      className="w-5 h-5 accent-[#0b4f3a]"
                    />
                    <div>
                      <p
                        className={`font-bold text-sm ${
                          g.bought
                            ? "line-through text-[#52635c]"
                            : "text-[#17231e]"
                        }`}
                      >
                        {g.item} ({g.weightKg} kg)
                      </p>
                      <p className="text-xs text-[#8a6518]">
                        Untuk: {g.recipient}
                      </p>
                    </div>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const next = gifts.filter((x) => x.id !== g.id);
                      setGifts(next);
                      persist("manasik_gifts", next);
                    }}
                    className="p-1.5 text-[#52635c] hover:text-red-600 cursor-pointer"
                    aria-label="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}

      {/* TAB 3: OBAT LANSIA & KARTU MEDIS ARAB */}
      {tab === "kesehatan" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <form
              onSubmit={addMed}
              className="lg:col-span-5 bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3 h-fit"
            >
              <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <Pill className="w-5 h-5 text-[#0b4f3a]" />
                Jadwal Obat Pribadi (WIB → Saudi)
              </h2>
              <p className="text-xs text-[#52635c]">
                Masukkan jam minum obat biasa di Indonesia (WIB), otomatis
                dikonversi ke Waktu Arab Saudi (selisih -4 jam).
              </p>
              <input
                type="text"
                required
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                placeholder="Nama Obat (mis. Amlodipine 5mg / Metformin / Vitamin)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-[#52635c] block mb-1">
                    Jam Biasa (WIB)
                  </label>
                  <input
                    type="time"
                    value={medTime}
                    onChange={(e) => setMedTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm font-mono font-bold"
                  />
                </div>
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-2 flex flex-col justify-center text-center">
                  <span className="text-[10px] font-bold text-[#52635c]">
                    Setara Waktu Saudi
                  </span>
                  <span className="font-mono font-extrabold text-sm text-[#0b4f3a]">
                    {convertWibToSaudi(medTime)}
                  </span>
                </div>
              </div>
              <input
                type="text"
                value={medDosage}
                onChange={(e) => setMedDosage(e.target.value)}
                placeholder="Dosis / aturan pakai"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0b4f3a] text-white font-bold text-sm cursor-pointer"
              >
                Simpan Jadwal Obat
              </button>
            </form>

            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e5e0d5] divide-y divide-[#f0ece3] h-fit">
              <div className="p-4 font-bold text-sm text-[#17231e]">
                Jadwal Obat Harian Anda ({meds.length})
              </div>
              {meds.length === 0 ? (
                <p className="p-6 text-center text-sm text-[#52635c]">
                  Belum ada jadwal obat. Tambahkan obat rutin darah tinggi,
                  diabetes, atau vitamin harian Anda di sini.
                </p>
              ) : (
                meds.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <label className="flex items-center gap-3 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={m.takenToday}
                        onChange={() => {
                          const next = meds.map((x) =>
                            x.id === m.id
                              ? { ...x, takenToday: !x.takenToday }
                              : x
                          );
                          setMeds(next);
                          persist("manasik_meds", next);
                        }}
                        className="w-5 h-5 accent-[#0b4f3a]"
                      />
                      <div>
                        <p
                          className={`font-bold text-sm ${
                            m.takenToday
                              ? "line-through text-[#52635c]"
                              : "text-[#17231e]"
                          }`}
                        >
                          {m.name}
                        </p>
                        <p className="text-xs text-[#0b4f3a] font-semibold">
                          {m.wibTime} WIB →{" "}
                          <strong>{convertWibToSaudi(m.wibTime)}</strong> •{" "}
                          {m.dosage}
                        </p>
                      </div>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const next = meds.filter((x) => x.id !== m.id);
                        setMeds(next);
                        persist("manasik_meds", next);
                      }}
                      className="p-1.5 text-[#52635c] hover:text-red-600 cursor-pointer"
                      aria-label="Hapus obat"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Panduan Keluhan Umum & Kalimat Apotek Nahdi / Al-Dawaa */}
          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-bold text-[#17231e] flex items-center gap-2">
                <Pill className="w-5 h-5 text-[#c89b3c]" />
                Keluhan Umum Tanah Suci &amp; Kalimat Beli Obat di Apotek Saudi
              </h2>
              <p className="text-xs sm:text-sm text-[#52635c]">
                Penanganan cepat kaki lecet, bibir pecah, batuk kering, kram,
                dan diare — ketuk tombol suara saat di Apotek Nahdi / Al-Dawaa.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SAUDI_PHARMACY_GUIDE.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm sm:text-base text-[#17231e]">
                      {item.issue}
                    </h3>
                    <button
                      type="button"
                      onClick={() => speakArabic(item.ar)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Suara Apotek
                    </button>
                  </div>
                  <p className="text-xs text-[#52635c] leading-relaxed">
                    <strong>Penanganan:</strong> {item.tip}
                  </p>
                  <p className="font-arabic text-xl text-right bg-[#faf8f3] p-3 rounded-xl border border-[#f0ece3]">
                    {item.ar}
                  </p>
                  <p className="text-[11px] italic text-[#0b4f3a]">
                    {item.latin} — ({item.askId})
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* First Aid + Arabic Medical Cards */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#17231e] flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-red-600" />
              P3K Jamaah &amp; Kartu Keluhan Medis Bahasa Arab
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FIRST_AID_MEDICAL_CARDS.map((card) => (
                <div
                  key={card.id}
                  className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-base text-[#17231e]">
                      {card.symptomId}
                    </h3>
                    <button
                      type="button"
                      onClick={() => speakArabic(card.arabic)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Suara Arab
                    </button>
                  </div>
                  <p className="font-arabic text-xl text-right bg-[#faf8f3] p-3 rounded-xl border border-[#f0ece3]">
                    {card.arabic}
                  </p>
                  <p className="text-xs italic text-[#0b4f3a]">
                    {card.transliteration}
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-[#52635c]">
                    {card.firstAidTips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 4: JURNAL PERJALANAN & IBADAH */}
      {tab === "jurnal" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={addJournal}
            className="lg:col-span-5 bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3 h-fit"
          >
            <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
              <BookHeart className="w-5 h-5 text-[#c89b3c]" />
              Tulis Catatan Kenangan Ibadah
            </h2>
            <input
              type="text"
              value={jLocation}
              onChange={(e) => setJLocation(e.target.value)}
              placeholder="Lokasi (mis. Masjid Nabawi / Jabal Rahmah)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
            />
            <textarea
              rows={4}
              required
              value={jNote}
              onChange={(e) => setJNote(e.target.value)}
              placeholder="Ceritakan momen berkesan hari ini..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
            />
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-xs font-bold cursor-pointer">
              <Camera className="w-4 h-4 text-[#0b4f3a]" />
              <span>{jPhoto ? "Foto Terlampir ✓" : "Tambah Foto Kenangan"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    try {
                      setJPhoto(await compressJournalPhoto(f));
                    } catch {}
                  }
                }}
              />
            </label>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0b4f3a] text-white font-bold text-sm cursor-pointer"
            >
              Simpan ke Jurnal
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-base text-[#17231e]">
                Catatan Jurnal Anda ({entries.length})
              </h3>
              {entries.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    const text = entries
                      .map((e) => `[${e.date}] ${e.location}\n${e.note}`)
                      .join("\n\n---\n\n");
                    navigator.clipboard?.writeText(text).catch(() => {});
                    setJournalCopied(true);
                    setTimeout(() => setJournalCopied(false), 1800);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f6ecd2] text-[#7a5811] text-xs font-bold cursor-pointer"
                >
                  {journalCopied ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{journalCopied ? "Disalin!" : "Salin Semua Cerita"}</span>
                </button>
              ) : null}
            </div>

            {entries.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#e5e0d5] p-8 text-center text-sm text-[#52635c]">
                Belum ada catatan jurnal. Simpan kisah perjalanan spiritual Anda
                agar selalu dikenang!
              </div>
            ) : (
              entries.map((en) => (
                <div
                  key={en.id}
                  className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-sm text-[#0b4f3a]">
                        {en.location}
                      </p>
                      <p className="text-[11px] text-[#52635c]">{en.date}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = entries.filter((x) => x.id !== en.id);
                        setEntries(next);
                        persist("manasik_journal", next);
                      }}
                      className="p-1 text-[#52635c] hover:text-red-600 cursor-pointer"
                      aria-label="Hapus catatan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-[#17231e] whitespace-pre-line">
                    {en.note}
                  </p>
                  {en.photoDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={en.photoDataUrl}
                      alt={en.location}
                      className="w-full max-h-60 object-cover rounded-xl border border-[#e5e0d5]"
                    />
                  ) : null}
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}

      {/* TAB 5: KABAR AMAN KELUARGA & JAM GANDA */}
      {tab === "keluarga" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Dual World Clocks */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-4">
            <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#0b4f3a]" />
              Jam Ganda: Arab Saudi ↔ Indonesia
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="haramain-pattern text-white rounded-2xl p-4">
                <span className="text-xs text-[#e5c774] font-bold block">
                  Makkah / Madinah (WAS)
                </span>
                <span className="text-2xl font-mono font-extrabold block mt-1">
                  {formatZoneClock("Asia/Riyadh")}
                </span>
              </div>
              <div className="bg-[#faf8f3] border border-[#e5e0d5] rounded-2xl p-4">
                <span className="text-xs text-[#0b4f3a] font-bold block">
                  WIB (Jakarta / +4 jam)
                </span>
                <span className="text-2xl font-mono font-extrabold text-[#17231e] block mt-1">
                  {formatZoneClock("Asia/Jakarta")}
                </span>
              </div>
              <div className="bg-[#faf8f3] border border-[#e5e0d5] rounded-2xl p-4">
                <span className="text-xs text-[#8a6518] font-bold block">
                  WITA (Makassar / +5 jam)
                </span>
                <span className="text-2xl font-mono font-extrabold text-[#17231e] block mt-1">
                  {formatZoneClock("Asia/Makassar")}
                </span>
              </div>
              <div className="bg-[#faf8f3] border border-[#e5e0d5] rounded-2xl p-4">
                <span className="text-xs text-[#52635c] font-bold block">
                  WIT (Jayapura / +6 jam)
                </span>
                <span className="text-2xl font-mono font-extrabold text-[#17231e] block mt-1">
                  {formatZoneClock("Asia/Jayapura")}
                </span>
              </div>
            </div>
            <p className="text-xs font-semibold text-[#0b4f3a] bg-emerald-50/70 border border-emerald-200 p-3 rounded-xl">
              {callAdvice}
            </p>
          </div>

          {/* 1-Tap WhatsApp Safe Update */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-4">
            <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-emerald-600" />
              Kirim Kabar Aman 1-Ketuk ke Keluarga
            </h2>
            <div className="space-y-3">
              <input
                type="tel"
                value={familyPhone}
                onChange={(e) => {
                  setFamilyPhone(e.target.value);
                  try {
                    localStorage.setItem("manasik_family_phone", e.target.value);
                  } catch {}
                }}
                placeholder="No. WA Keluarga (mis. 62812xxxxxxx — kosongkan untuk pilih grup WA)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
              />
              <select
                value={familyCity}
                onChange={(e) => setFamilyCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm font-semibold"
              >
                <option>Makkah Al-Mukarramah</option>
                <option>Madinah Al-Munawwarah</option>
                <option>Bandara Jeddah</option>
                <option>Padang Arafah / Mina</option>
              </select>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "baru selesai Tawaf & Sa'i dengan lancar",
                  "baru selesai sholat berjamaah & berdoa",
                  "sudah tiba dengan selamat di hotel",
                  "sedang bersiap ziarah bersama rombongan",
                ].map((act) => (
                  <button
                    key={act}
                    type="button"
                    onClick={() => setFamilyActivity(act)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      familyActivity === act
                        ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                        : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5]"
                    }`}
                  >
                    {act}
                  </button>
                ))}
              </div>
              <div className="bg-[#faf8f3] border border-[#e5e0d5] rounded-xl p-3 text-xs whitespace-pre-line text-[#17231e]">
                {safeUpdateText}
              </div>
              <a
                href={waSafeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                Kirim Kabar Aman via WhatsApp
              </a>
            </div>
          </div>

          {/* Generator Pesan WA Pamitan Berangkat & Ucapan Pulang Mabrur */}
          <div className="lg:col-span-12 bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-[#c89b3c]" />
                  Generator Pesan WA Pamitan Berangkat &amp; Pulang Mabrur
                </h2>
                <p className="text-xs text-[#52635c]">
                  Siapkan teks sopan untuk dikirim ke keluarga besar &amp; grup
                  kantor sebelum terbang maupun setibanya di tanah air.
                </p>
              </div>
              <div className="inline-flex rounded-xl bg-[#faf8f3] border border-[#e5e0d5] p-1">
                <button
                  type="button"
                  onClick={() => setFarewellMode("berangkat")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    farewellMode === "berangkat"
                      ? "bg-[#0b4f3a] text-white"
                      : "text-[#52635c]"
                  }`}
                >
                  Pamitan Berangkat
                </button>
                <button
                  type="button"
                  onClick={() => setFarewellMode("pulang")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    farewellMode === "pulang"
                      ? "bg-[#0b4f3a] text-white"
                      : "text-[#52635c]"
                  }`}
                >
                  Ucapan Pulang Mabrur
                </button>
              </div>
            </div>

            <input
              type="text"
              value={pilgrimSenderName}
              onChange={(e) => setPilgrimSenderName(e.target.value)}
              placeholder="Nama Anda & keluarga (mis. Ahmad & Keluarga)"
              className="w-full sm:max-w-md px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
            />

            <div className="bg-[#faf8f3] border border-[#e5e0d5] rounded-2xl p-4 text-xs sm:text-sm whitespace-pre-line text-[#17231e] leading-relaxed">
              {farewellText}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(farewellText).catch(() => {});
                  setFarewellCopied(true);
                  setTimeout(() => setFarewellCopied(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#f6ecd2] text-[#7a5811] text-xs font-bold cursor-pointer"
              >
                {farewellCopied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {farewellCopied ? "Tersalin!" : "Salin Teks"}
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(farewellText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
              >
                <Send className="w-4 h-4" />
                Kirim ke WhatsApp
              </a>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 5: PLAYLIST AUDIO PERJALANAN BUS & DOA SAFAR */}
      {tab === "bus" ? (
        <section className="bg-white rounded-3xl border border-[#e5e0d5] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-lg text-[#17231e] flex items-center gap-2">
                <Bus className="w-5 h-5 text-[#0b4f3a]" />
                Playlist Audio Perjalanan Bus &amp; Doa Safar
              </h2>
              <p className="text-xs sm:text-sm text-[#52635c]">
                Cocok diputar otomatis di dalam bus Madinah↔Makkah, menuju
                Miqat, atau saat perjalanan ziarah.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setBusAudioRate((r) => (r === 1 ? 0.75 : 1))}
                className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  busAudioRate === 0.75
                    ? "bg-[#f6ecd2] border-[#c89b3c] text-[#7a5811]"
                    : "bg-[#faf8f3] border-[#e5e0d5] text-[#52635c]"
                }`}
              >
                {busAudioRate === 0.75 ? "0.75x Pelan" : "1x Tartil"}
              </button>
              {playlistActiveIdx !== null ? (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setPlaylistActiveIdx(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Hentikan Playlist
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => playBusPlaylistFrom(0)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white text-xs font-bold cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Putar Semua Beruntun
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {BUS_TRAVEL_PLAYLIST.map((track, idx) => {
              const active = playlistActiveIdx === idx;
              return (
                <div
                  key={track.id}
                  className={`p-4 rounded-2xl border space-y-2.5 transition-colors ${
                    active
                      ? "bg-emerald-50 border-[#0b4f3a]"
                      : "bg-[#faf8f3] border-[#e5e0d5]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#17231e]">
                      {track.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (active) {
                          stopSpeech();
                          setPlaylistActiveIdx(null);
                        } else {
                          playBusPlaylistFrom(idx);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 ${
                        active
                          ? "bg-red-600 text-white"
                          : "bg-[#0b4f3a] text-white hover:bg-[#0f6b4e]"
                      }`}
                    >
                      {active ? "⏹ Hentikan" : "▶ Putar"}
                    </button>
                  </div>
                  <p className="font-arabic text-xl text-right text-[#17231e]">
                    {track.arabic}
                  </p>
                  <p className="text-xs italic text-[#0b4f3a]">{track.latin}</p>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function PerjalananPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-[#52635c]">
          Memuat halaman perjalanan...
        </div>
      }
    >
      <PerjalananContent />
    </Suspense>
  );
}
