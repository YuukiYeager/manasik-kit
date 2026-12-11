"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckSquare,
  CreditCard,
  Maximize2,
  PhoneCall,
  Plus,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import { PACKING_CHECKLIST } from "@/data/manasik";

interface IdCardData {
  fullName: string;
  kloter: string;
  passportNo: string;
  hotelMakkah: string;
  hotelMadinah: string;
  guideName: string;
  guidePhone: string;
  medicalNote: string;
}

const DEFAULT_ID_CARD: IdCardData = {
  fullName: "",
  kloter: "KLOTER-12",
  passportNo: "",
  hotelMakkah: "Pullman Zamzam Makkah",
  hotelMadinah: "Anwar Al Madinah Mövenpick",
  guideName: "Ust. Pembimbing Rombongan",
  guidePhone: "+62 812-0000-0000",
  medicalNote: "Tidak ada alergi obat",
};

const SAUDI_HOTLINES = [
  { label: "Darurat Terpadu Makkah (Polisi/Medis)", number: "911" },
  { label: "Ambulans / Bulan Sabit Merah Saudi", number: "997" },
  { label: "Polisi Arab Saudi", number: "999" },
  { label: "Hotline KJRI Jeddah (WNI / Jamaah)", number: "+966126676020" },
];

function ToolsContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const [tab, setTab] = useState<"idcard" | "kurs" | "checklist">(
    initialTab === "kurs"
      ? "kurs"
      : initialTab === "checklist"
        ? "checklist"
        : "idcard"
  );

  // ID Card state
  const [idCard, setIdCard] = useState<IdCardData>(DEFAULT_ID_CARD);
  const [showCardFullscreen, setShowCardFullscreen] = useState(false);

  // Currency converter state
  const [rate, setRate] = useState<number>(4300);
  const [sarAmount, setSarAmount] = useState<string>("50");
  const [idrAmount, setIdrAmount] = useState<string>("215000");

  // Checklist state
  const [genderFilter, setGenderFilter] = useState<"all" | "pria" | "wanita">(
    "all"
  );
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [customItems, setCustomItems] = useState<
    { id: string; label: string }[]
  >([]);
  const [newItemText, setNewItemText] = useState("");

  useEffect(() => {
    try {
      const savedCard = localStorage.getItem("manasik_id_card");
      if (savedCard) setIdCard({ ...DEFAULT_ID_CARD, ...JSON.parse(savedCard) });
      const savedChecks = localStorage.getItem("manasik_packing_checked");
      if (savedChecks) setCheckedIds(JSON.parse(savedChecks));
      const savedCustom = localStorage.getItem("manasik_packing_custom");
      if (savedCustom) setCustomItems(JSON.parse(savedCustom));
      const savedRate = localStorage.getItem("manasik_sar_rate");
      if (savedRate) {
        const r = Number(savedRate);
        if (r > 1000) {
          setRate(r);
          setIdrAmount(String(Math.round(50 * r)));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const updateIdCard = <K extends keyof IdCardData>(
    key: K,
    value: IdCardData[K]
  ) => {
    setIdCard((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem("manasik_id_card", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSarChange = (val: string) => {
    setSarAmount(val);
    const num = parseFloat(val);
    setIdrAmount(Number.isFinite(num) ? String(Math.round(num * rate)) : "");
  };

  const handleIdrChange = (val: string) => {
    setIdrAmount(val);
    const num = parseFloat(val);
    setSarAmount(
      Number.isFinite(num) && rate > 0 ? (num / rate).toFixed(2) : ""
    );
  };

  const handleRateChange = (val: string) => {
    const r = Number(val);
    if (!Number.isFinite(r) || r <= 0) return;
    setRate(r);
    try {
      localStorage.setItem("manasik_sar_rate", String(r));
    } catch {
      // ignore
    }
    const sar = parseFloat(sarAmount);
    if (Number.isFinite(sar)) {
      setIdrAmount(String(Math.round(sar * r)));
    }
  };

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem("manasik_packing_checked", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const addCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newItemText.trim();
    if (!label) return;
    const item = { id: `custom-${Date.now()}`, label };
    const next = [...customItems, item];
    setCustomItems(next);
    setNewItemText("");
    try {
      localStorage.setItem("manasik_packing_custom", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const visibleChecklist = PACKING_CHECKLIST.filter(
    (item) =>
      genderFilter === "all" ||
      item.gender === "all" ||
      item.gender === genderFilter
  );
  const totalChecklistCount = visibleChecklist.length + customItems.length;
  const doneChecklistCount =
    visibleChecklist.filter((i) => checkedIds.includes(i.id)).length +
    customItems.filter((i) => checkedIds.includes(i.id)).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
          <Wrench className="w-6 h-6 text-[#0b4f3a]" />
          Alat Bantu Jamaah
        </h1>
        <p className="text-sm text-[#52635c]">
          Kartu Identitas Darurat Bilingual (ID + Arab), Konverter Riyal Saudi,
          dan Checklist Perlengkapan Haji &amp; Umroh.
        </p>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-2xl border border-[#e5e0d5]">
        {[
          { id: "idcard", label: "Kartu ID & Darurat", icon: CreditCard },
          { id: "kurs", label: "Kurs SAR ↔ IDR", icon: Wallet },
          { id: "checklist", label: "Checklist Bawaan", icon: CheckSquare },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setTab(item.id as "idcard" | "kurs" | "checklist")
              }
              className={`py-2.5 px-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                tab === item.id
                  ? "bg-[#0b4f3a] text-white"
                  : "text-[#52635c] hover:bg-[#faf8f3]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0 hidden sm:block" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: DIGITAL EMERGENCY ID CARD */}
      {tab === "idcard" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Preview Card */}
          <div className="lg:col-span-6 space-y-4">
            <div className="haramain-pattern rounded-3xl p-6 text-white border border-[#d4af57]/50 shadow-lg space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-white/15 pb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#e5c774]">
                    KARTU DARURAT JAMAAH INDONESIA
                  </span>
                  <h2 className="text-xl font-extrabold mt-0.5">
                    {idCard.fullName || "Nama Jamaah Belum Diisi"}
                  </h2>
                  <p className="text-xs text-emerald-100">
                    Rombongan: {idCard.kloter || "-"}{" "}
                    {idCard.passportNo ? `• Paspor: ${idCard.passportNo}` : ""}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white/15 text-xs font-bold">
                  🇮🇩 ID
                </span>
              </div>

              <div className="bg-white/10 rounded-2xl p-3.5 text-right space-y-1">
                <p className="font-arabic text-xl text-[#f6ecd2]">
                  أَنَا حَاجّ / مُعْتَمِر مِنْ إِنْدُونِيسْيَا. إِذَا كُنْتُ تَائِهًا، يُرْجَى مُسَاعَدَتِي لِلِاتِّصَالِ بِمُطَوِّفِي
                </p>
                <p className="text-[11px] text-emerald-100/90 text-left">
                  (Saya jamaah Haji/Umroh dari Indonesia. Jika saya tersesat,
                  mohon bantu hubungi pembimbing saya.)
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="bg-white/10 rounded-xl p-3">
                  <span className="text-[#e5c774] font-bold block">
                    Hotel Makkah / فندق مكة
                  </span>
                  <span className="font-semibold">{idCard.hotelMakkah || "-"}</span>
                </div>
                <div className="bg-white/10 rounded-xl p-3">
                  <span className="text-[#e5c774] font-bold block">
                    Hotel Madinah / فندق المدينة
                  </span>
                  <span className="font-semibold">
                    {idCard.hotelMadinah || "-"}
                  </span>
                </div>
                <div className="bg-white/10 rounded-xl p-3">
                  <span className="text-[#e5c774] font-bold block">
                    Muthawwif / المطوّف
                  </span>
                  <span className="font-semibold block">
                    {idCard.guideName || "-"}
                  </span>
                  <span className="font-mono text-emerald-100">
                    {idCard.guidePhone || "-"}
                  </span>
                </div>
                <div className="bg-white/10 rounded-xl p-3">
                  <span className="text-[#e5c774] font-bold block">
                    Catatan Medis / طبي
                  </span>
                  <span className="font-semibold">
                    {idCard.medicalNote || "-"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowCardFullscreen(true)}
                className="w-full py-2.5 rounded-xl bg-[#e5c774] text-[#17231e] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
                Tampilkan Layar Penuh (Untuk Petugas/Askar)
              </button>
            </div>

            {/* Emergency Hotlines */}
            <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
              <h3 className="font-bold text-sm text-[#17231e] flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-red-600" />
                Nomor Darurat Penting Arab Saudi
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SAUDI_HOTLINES.map((h) => (
                  <a
                    key={h.number}
                    href={`tel:${h.number}`}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] hover:border-red-300"
                  >
                    <span className="text-xs font-semibold text-[#17231e]">
                      {h.label}
                    </span>
                    <span className="font-mono font-bold text-sm text-red-700 shrink-0 ml-2">
                      {h.number}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Edit Form */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3.5">
            <h3 className="font-bold text-base text-[#17231e]">
              Isi Data Kartu Identitas Anda
            </h3>
            <p className="text-xs text-[#52635c]">
              Data tersimpan aman di perangkat HP Anda sendiri dan bisa diakses
              tanpa internet.
            </p>
            <div className="space-y-3">
              {(
                [
                  ["fullName", "Nama Lengkap (sesuai Paspor)", "H. Abdullah"],
                  ["kloter", "Kode Rombongan / Kloter", "KLOTER-12"],
                  ["passportNo", "Nomor Paspor (Opsional)", "C1234567"],
                  ["hotelMakkah", "Hotel di Makkah", "Pullman Zamzam Makkah"],
                  [
                    "hotelMadinah",
                    "Hotel di Madinah",
                    "Anwar Al Madinah Mövenpick",
                  ],
                  ["guideName", "Nama Pembimbing / Muthawwif", "Ust. Hasan"],
                  ["guidePhone", "No. HP / WA Pembimbing", "+62 812-xxxx-xxxx"],
                  [
                    "medicalNote",
                    "Golongan Darah / Riwayat Medis / Alergi",
                    "Gol. O, Hipertensi ringan",
                  ],
                ] as [keyof IdCardData, string, string][]
              ).map(([field, label, placeholder]) => (
                <div key={field}>
                  <label className="block text-xs font-bold text-[#52635c] mb-1">
                    {label}
                  </label>
                  <input
                    type="text"
                    value={idCard[field]}
                    onChange={(e) => updateIdCard(field, e.target.value)}
                    placeholder={placeholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm focus:outline-none focus:border-[#0b4f3a]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 2: SAR <-> IDR CURRENCY CONVERTER */}
      {tab === "kurs" ? (
        <div className="max-w-2xl bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="font-bold text-lg text-[#17231e]">
                Konverter Riyal Saudi (SAR) ↔ Rupiah (IDR)
              </h2>
              <p className="text-xs text-[#52635c]">
                Memudahkan transaksi belanja kurma, taksi, dan makan di Makkah
                &amp; Madinah.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[#52635c]">1 SAR = Rp</span>
              <input
                type="number"
                value={rate}
                onChange={(e) => handleRateChange(e.target.value)}
                className="w-24 px-2.5 py-1.5 rounded-lg border border-[#e5e0d5] bg-[#faf8f3] font-mono font-bold text-right"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#0b4f3a]">
                Riyal Arab Saudi (SAR / ر.س)
              </label>
              <input
                type="number"
                value={sarAmount}
                onChange={(e) => handleSarChange(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#0b4f3a]/30 bg-[#faf8f3] text-2xl font-mono font-bold text-[#17231e] focus:outline-none focus:border-[#0b4f3a]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#8a6518]">
                Rupiah Indonesia (IDR / Rp)
              </label>
              <input
                type="number"
                value={idrAmount}
                onChange={(e) => handleIdrChange(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#c89b3c]/40 bg-[#faf8f3] text-2xl font-mono font-bold text-[#17231e] focus:outline-none focus:border-[#c89b3c]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#52635c]">
              Nominal Cepat (Riyal):
            </p>
            <div className="flex flex-wrap gap-2">
              {[5, 10, 20, 50, 100, 200, 500].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleSarChange(String(preset))}
                  className="px-3.5 py-2 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] hover:border-[#0b4f3a] text-sm font-mono font-bold cursor-pointer"
                >
                  {preset} SAR
                </button>
              ))}
            </div>
          </div>

          <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-4 text-sm text-emerald-950">
            <strong>
              {Number(sarAmount || 0).toLocaleString("id-ID")} SAR
            </strong>{" "}
            ≈{" "}
            <strong className="text-lg text-[#0b4f3a]">
              Rp {Number(idrAmount || 0).toLocaleString("id-ID")}
            </strong>
          </div>
        </div>
      ) : null}

      {/* TAB 3: PACKING CHECKLIST */}
      {tab === "checklist" ? (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all", label: "Semua" },
                { id: "pria", label: "Khusus Pria" },
                { id: "wanita", label: "Khusus Wanita" },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() =>
                    setGenderFilter(g.id as "all" | "pria" | "wanita")
                  }
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    genderFilter === g.id
                      ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                      : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5]"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="text-sm font-bold text-[#0b4f3a]">
              Siap: {doneChecklistCount} / {totalChecklistCount} item (
              {totalChecklistCount > 0
                ? Math.round((doneChecklistCount / totalChecklistCount) * 100)
                : 0}
              %)
            </div>
          </div>

          {/* Add Custom Item */}
          <form onSubmit={addCustomItem} className="flex gap-2">
            <input
              type="text"
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              placeholder="Tambah barang bawaan sendiri (mis. Kacamata baca, vitamin)..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-[#e5e0d5] text-sm focus:outline-none focus:border-[#0b4f3a]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0b4f3a] text-white text-sm font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tambah
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-[#e5e0d5] divide-y divide-[#f0ece3]">
            {visibleChecklist.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  className="flex items-center gap-3 p-4 cursor-pointer hover:bg-[#faf8f3]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCheck(item.id)}
                    className="w-5 h-5 accent-[#0b4f3a] shrink-0"
                  />
                  <div className="flex-1">
                    <span
                      className={`text-sm font-medium ${
                        checked ? "line-through text-[#52635c]" : "text-[#17231e]"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="block text-[11px] text-[#8a6518] font-semibold">
                      {item.category}
                    </span>
                  </div>
                </label>
              );
            })}

            {customItems.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  className="flex items-center gap-3 p-4 cursor-pointer hover:bg-[#faf8f3]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCheck(item.id)}
                    className="w-5 h-5 accent-[#0b4f3a] shrink-0"
                  />
                  <div className="flex-1">
                    <span
                      className={`text-sm font-medium ${
                        checked ? "line-through text-[#52635c]" : "text-[#17231e]"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="block text-[11px] text-emerald-700 font-semibold">
                      Tambahan Pribadi
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Fullscreen ID Card Modal */}
      {showCardFullscreen ? (
        <div
          className="fixed inset-0 z-50 bg-[#0b4f3a] text-white p-6 flex flex-col items-center justify-center overflow-y-auto"
          onClick={() => setShowCardFullscreen(false)}
        >
          <button
            type="button"
            onClick={() => setShowCardFullscreen(false)}
            className="absolute top-5 right-5 p-3 rounded-full bg-white/15 cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="max-w-xl w-full space-y-5 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-arabic text-3xl sm:text-4xl text-[#e5c774]">
              أَنَا حَاجّ / مُعْتَمِر مِنْ إِنْدُونِيسْيَا، أَحْتَاجُ إِلَى مُسَاعَدَة
            </p>
            <h2 className="text-3xl font-extrabold">
              {idCard.fullName || "Jamaah Indonesia"}
            </h2>
            <div className="bg-white/10 rounded-2xl p-5 text-left space-y-2 text-base">
              <p>
                <strong>Kloter / Group:</strong> {idCard.kloter || "-"}
              </p>
              <p>
                <strong>Hotel Makkah (فندق مكة):</strong>{" "}
                {idCard.hotelMakkah || "-"}
              </p>
              <p>
                <strong>Hotel Madinah (فندق المدينة):</strong>{" "}
                {idCard.hotelMadinah || "-"}
              </p>
              <p>
                <strong>Muthawwif / Guide (المطوّف):</strong>{" "}
                {idCard.guideName} ({idCard.guidePhone})
              </p>
              <p>
                <strong>Medical Note:</strong> {idCard.medicalNote || "-"}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function ToolsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-[#52635c]">
          Memuat alat bantu jamaah...
        </div>
      }
    >
      <ToolsContent />
    </Suspense>
  );
}
