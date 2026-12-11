"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CalendarClock,
  Camera,
  CheckCircle2,
  DatabaseBackup,
  Download,
  FolderLock,
  Luggage,
  PiggyBank,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import HubSubNav from "@/components/HubSubNav";

interface StoredDoc {
  id: string;
  docType: string;
  label: string;
  imageDataUrl: string;
  savedAt: string;
}

const PREP_MILESTONES = [
  { id: "p-60-1", phase: "H-60 s/d H-30", text: "Cek masa berlaku paspor (minimal 6 bulan dari tanggal pulang)." },
  { id: "p-60-2", phase: "H-60 s/d H-30", text: "Vaksin Meningitis & Polio sesuai syarat terbaru + simpan kartu ICV." },
  { id: "p-30-1", phase: "H-30 s/d H-14", text: "Latihan jalan kaki rutin 30–60 menit/hari agar fisik siap untuk Tawaf & Sa'i." },
  { id: "p-30-2", phase: "H-30 s/d H-14", text: "Ikuti manasik & coba Kuis Manasik di Manasik Kit." },
  { id: "p-14-1", phase: "H-14 s/d H-7", text: "Tukar uang Riyal (SAR) pecahan kecil (5, 10, 50 SAR) & siapkan obat pribadi + resep dokter." },
  { id: "p-7-1", phase: "H-7 s/d H-3", text: "Install aplikasi Nusuk (izin Raudhah), aktifkan paket roaming/eSIM, dan simpan scan dokumen ke Brankas." },
  { id: "p-1-1", phase: "H-1", text: "Timbang koper di Kalkulator Bagasi, isi Kartu ID Digital, dan pamit mohon doa restu keluarga." },
];

const SAUDI_SIM_PROVIDERS = [
  {
    name: "STC (Sawa)",
    coverage: "Terkuat & paling stabil di dalam area Masjidil Haram & Masjid Nabawi",
    price: "± 40–100 SAR (paket 7–30 hari)",
    tip: "Loket resmi tersedia 24 jam di area kedatangan Bandara Jeddah & Madinah; bawa paspor asli.",
  },
  {
    name: "Mobily",
    coverage: "Sangat baik di Makkah, Madinah & sepanjang jalur Kereta Cepat",
    price: "± 35–90 SAR",
    tip: "Banyak pilihan paket khusus kuota besar & eSIM aktivasi cepat.",
  },
  {
    name: "Zain KSA",
    coverage: "Baik di area kota & hotel sekitar Haramain, harga paling ekonomis",
    price: "± 30–75 SAR",
    tip: "Cocok bagi jamaah yang fokus chat WhatsApp & Google Maps hemat kuota.",
  },
  {
    name: "Roaming Indonesia (Telkomsel / XL / Indosat) / eSIM Travel",
    coverage: "Praktis langsung aktif begitu pesawat mendarat tanpa ganti kartu",
    price: "± Rp 250.000 – Rp 550.000 (paket Umroh 10–15 hari)",
    tip: "Paling mudah untuk jamaah lansia agar nomor WhatsApp & OTP bank Indonesia tetap aktif.",
  },
];

async function compressDocImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 900 / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function PersiapanContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const [tab, setTab] = useState<
    "countdown" | "brankas" | "sim" | "tabungan" | "backup"
  >(
    initialTab === "brankas" ||
      initialTab === "sim" ||
      initialTab === "tabungan" ||
      initialTab === "backup"
      ? initialTab
      : "countdown"
  );

  // 1. Countdown & Milestones
  const [departureDate, setDepartureDate] = useState("");
  const [donePrep, setDonePrep] = useState<string[]>([]);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // 2. Offline Document Vault
  const [docs, setDocs] = useState<StoredDoc[]>([]);
  const [docType, setDocType] = useState("Paspor");
  const [docLabel, setDocLabel] = useState("");
  const [previewDoc, setPreviewDoc] = useState<StoredDoc | null>(null);
  const [docStatus, setDocStatus] = useState("");

  // 4. Savings Calculator
  const [packagePreset, setPackagePreset] = useState("Umroh Reguler");
  const [targetCostIdr, setTargetCostIdr] = useState(32000000);
  const [currentSavedIdr, setCurrentSavedIdr] = useState(5000000);
  const [monthsLeft, setMonthsLeft] = useState(18);

  // 5. Backup / Restore
  const [backupMsg, setBackupMsg] = useState("");

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    try {
      const dep = localStorage.getItem("manasik_departure_date");
      if (dep) setDepartureDate(dep);
      const pr = localStorage.getItem("manasik_prep_done");
      if (pr) setDonePrep(JSON.parse(pr));
      const dc = localStorage.getItem("manasik_doc_vault_v1");
      if (dc) setDocs(JSON.parse(dc));
    } catch {}
  }, []);

  const togglePrep = (id: string) => {
    setDonePrep((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem("manasik_prep_done", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleUploadDoc = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocStatus("Menyimpan dokumen secara lokal di HP...");
    try {
      const dataUrl = await compressDocImage(file);
      const newDoc: StoredDoc = {
        id: `doc-${Date.now()}`,
        docType,
        label: docLabel.trim() || `${docType} (${new Date().toLocaleDateString("id-ID")})`,
        imageDataUrl: dataUrl,
        savedAt: new Date().toLocaleString("id-ID"),
      };
      const next = [newDoc, ...docs].slice(0, 8);
      localStorage.setItem("manasik_doc_vault_v1", JSON.stringify(next));
      setDocs(next);
      setDocLabel("");
      setDocStatus("Dokumen berhasil disimpan lokal di perangkat Anda (offline).");
    } catch {
      setDocStatus(
        "Gagal menyimpan (memori browser mungkin penuh). Coba hapus dokumen lama atau pakai foto resolusi lebih kecil."
      );
    }
  };

  const deleteDoc = (id: string) => {
    const next = docs.filter((d) => d.id !== id);
    setDocs(next);
    try {
      localStorage.setItem("manasik_doc_vault_v1", JSON.stringify(next));
    } catch {}
  };

  // Export all manasik_* localStorage keys to JSON file
  const handleExportBackup = () => {
    try {
      const payload: Record<string, string> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("manasik_")) {
          payload[key] = localStorage.getItem(key) || "";
        }
      }
      const blob = new Blob(
        [
          JSON.stringify(
            {
              app: "Manasik Kit",
              exportedAt: new Date().toISOString(),
              data: payload,
            },
            null,
            2
          ),
        ],
        { type: "application/json" }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `manasik-kit-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupMsg(
        `Berhasil mengunduh backup (${Object.keys(payload).length} data tersimpan).`
      );
    } catch {
      setBackupMsg("Gagal membuat file backup.");
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { data?: Record<string, string> };
      if (!parsed?.data || typeof parsed.data !== "object") {
        setBackupMsg("Format file backup tidak valid.");
        return;
      }
      let restored = 0;
      for (const [k, v] of Object.entries(parsed.data)) {
        if (k.startsWith("manasik_") && typeof v === "string") {
          localStorage.setItem(k, v);
          restored++;
        }
      }
      setBackupMsg(
        `Berhasil memulihkan ${restored} data pribadi! Muat ulang halaman agar seluruh tab ter-update.`
      );
    } catch {
      setBackupMsg("Gagal membaca file JSON backup.");
    }
  };

  // Countdown math
  let daysRemaining: number | null = null;
  let hoursRemaining = 0;
  if (departureDate) {
    const target = new Date(`${departureDate}T00:00:00`).getTime();
    const diff = target - nowMs;
    if (Number.isFinite(diff)) {
      daysRemaining = Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
      hoursRemaining = Math.max(
        0,
        Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      );
    }
  }

  const remainingIdr = Math.max(0, targetCostIdr - currentSavedIdr);
  const perMonthIdr = monthsLeft > 0 ? Math.ceil(remainingIdr / monthsLeft) : remainingIdr;
  const perDayIdr = Math.ceil(perMonthIdr / 30);
  const savingsPct =
    targetCostIdr > 0
      ? Math.min(100, Math.round((currentSavedIdr / targetCostIdr) * 100))
      : 0;

  return (
    <div className="space-y-5">
      <HubSubNav group="alat" />
      <div>
        <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
          <CalendarClock className="w-6 h-6 text-[#0b4f3a]" />
          Persiapan Berangkat, Brankas Dokumen &amp; Tabungan
        </h1>
        <p className="text-sm text-[#52635c]">
          Hitung mundur keberangkatan, simpan scan dokumen offline di HP,
          panduan SIM/eSIM &amp; Nusuk, kalkulator tabungan, dan backup data.
        </p>
      </div>

      {/* Scrollable Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar bg-white p-1.5 rounded-2xl border border-[#e5e0d5]">
        {[
          { id: "countdown", label: "Countdown & H-60", icon: CalendarClock },
          { id: "brankas", label: "Brankas Dokumen", icon: FolderLock },
          { id: "sim", label: "Bagasi, Bandara & SIM", icon: Smartphone },
          { id: "tabungan", label: "Kalkulator Tabungan", icon: PiggyBank },
          { id: "backup", label: "Backup & Restore", icon: DatabaseBackup },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setTab(
                  item.id as
                    | "countdown"
                    | "brankas"
                    | "sim"
                    | "tabungan"
                    | "backup"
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

      {/* TAB 1: COUNTDOWN & TIMELINE H-60 */}
      {tab === "countdown" ? (
        <div className="space-y-5">
          <div className="haramain-pattern rounded-3xl p-6 text-white border border-[#d4af57]/30 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#e5c774]">
                Hitung Mundur Keberangkatan ke Tanah Suci
              </span>
              {daysRemaining !== null ? (
                <div>
                  <p className="text-3xl sm:text-4xl font-mono font-extrabold">
                    {daysRemaining} Hari {hoursRemaining} Jam lagi
                  </p>
                  <p className="text-xs text-emerald-100 mt-1">
                    Tanggal berangkat: {departureDate} • Semoga diberikan
                    kesehatan &amp; kelancaran!
                  </p>
                </div>
              ) : (
                <p className="text-base text-emerald-100">
                  Pilih rencana tanggal keberangkatan Anda di samping untuk
                  memulai countdown.
                </p>
              )}
            </div>

            <div className="bg-white/10 rounded-2xl p-4 border border-white/20 space-y-1.5">
              <label className="text-xs font-bold text-[#e5c774] block">
                Atur Tanggal Terbang
              </label>
              <input
                type="date"
                value={departureDate}
                onChange={(e) => {
                  setDepartureDate(e.target.value);
                  try {
                    localStorage.setItem("manasik_departure_date", e.target.value);
                  } catch {}
                }}
                className="px-3 py-2 rounded-xl bg-white text-[#17231e] text-sm font-bold"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#e5e0d5] divide-y divide-[#f0ece3]">
            <div className="p-4 flex items-center justify-between">
              <h2 className="font-bold text-base text-[#17231e]">
                Timeline Ceklis Persiapan H-60 sampai H-1
              </h2>
              <span className="text-xs font-bold text-[#0b4f3a]">
                {donePrep.length}/{PREP_MILESTONES.length} siap
              </span>
            </div>
            {PREP_MILESTONES.map((m) => {
              const checked = donePrep.includes(m.id);
              return (
                <label
                  key={m.id}
                  className="flex items-start gap-3 p-4 cursor-pointer hover:bg-[#faf8f3]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePrep(m.id)}
                    className="w-5 h-5 mt-0.5 accent-[#0b4f3a] shrink-0"
                  />
                  <div>
                    <span className="text-[11px] font-bold text-[#8a6518] block">
                      {m.phase}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        checked ? "line-through text-[#52635c]" : "text-[#17231e]"
                      }`}
                    >
                      {m.text}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* TAB 2: BRANKAS DOKUMEN OFFLINE (LOKAL DI HP) */}
      {tab === "brankas" ? (
        <div className="space-y-5">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 text-xs sm:text-sm text-emerald-950 flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#0b4f3a] shrink-0 mt-0.5" />
            <span>
              <strong>Privasi 100% Lokal:</strong> Foto Paspor, Visa, Tiket,
              Kartu Vaksin, atau Izin Nusuk yang Anda simpan di sini{" "}
              <strong>HANYA tersimpan di HP Anda sendiri</strong> (tidak
              pernah dikirim ke server mana pun) dan tetap bisa dibuka saat
              offline di imigrasi/bandara.
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3 h-fit">
              <h2 className="font-bold text-base text-[#17231e]">
                Simpan Foto Dokumen Baru
              </h2>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm font-semibold"
              >
                <option>Paspor</option>
                <option>Visa Haji / Umroh</option>
                <option>Tiket Pesawat</option>
                <option>Izin Tasreh Raudhah (Nusuk)</option>
                <option>Kartu Vaksin Meningitis / Polio</option>
                <option>Voucher Hotel &amp; Asuransi</option>
              </select>
              <input
                type="text"
                value={docLabel}
                onChange={(e) => setDocLabel(e.target.value)}
                placeholder="Nama catatan (mis. Paspor Ibu Aminah)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
              />
              <label className="w-full py-3 px-4 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer">
                <Camera className="w-4 h-4" />
                <span>Ambil / Pilih Foto Dokumen</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadDoc}
                  className="hidden"
                />
              </label>
              {docStatus ? (
                <p className="text-xs font-semibold text-[#0b4f3a]">
                  {docStatus}
                </p>
              ) : null}
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {docs.length === 0 ? (
                <div className="sm:col-span-2 bg-white rounded-2xl border border-[#e5e0d5] p-8 text-center text-sm text-[#52635c]">
                  Brankas masih kosong. Unggah foto paspor, visa, atau izin
                  Nusuk agar siap ditunjukkan 1-ketuk di bandara &amp; Masjid
                  Nabawi!
                </div>
              ) : (
                docs.map((d) => (
                  <div
                    key={d.id}
                    className="bg-white rounded-2xl border border-[#e5e0d5] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#f6ecd2] text-[#7a5811]">
                        {d.docType}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteDoc(d.id)}
                        className="p-1 text-[#52635c] hover:text-red-600 cursor-pointer"
                        aria-label="Hapus dokumen"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="font-bold text-sm text-[#17231e] truncate">
                      {d.label}
                    </p>
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(d)}
                      className="w-full cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={d.imageDataUrl}
                        alt={d.label}
                        className="w-full h-36 object-cover rounded-xl border border-[#e5e0d5]"
                      />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 3: ATURAN BAGASI BANDARA, SIM CARD / eSIM SAUDI & APLIKASI WAJIB */}
      {tab === "sim" ? (
        <div className="space-y-5">
          {/* PERINGATAN BARANG TERLARANG KABIN DITARUH DI PALING ATAS */}
          <section className="bg-red-50 border-2 border-red-200 rounded-3xl p-5 space-y-3">
            <h2 className="font-bold text-base text-red-950 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
              ⚠️ BACA SEBELUM KE BANDARA: Aturan Bagasi &amp; Barang Sering Disita
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="bg-white rounded-2xl border border-red-200 p-4 space-y-1.5">
                <p className="font-bold text-red-800">
                  ❌ DILARANG di Tas Kabin (Masuk Koper Bagasi Bawah)
                </p>
                <ul className="list-disc pl-4 space-y-1 text-[#17231e]">
                  <li>
                    <strong>Gunting kecil tahallul, gunting kuku &amp; pisau cukur</strong>{" "}
                    (paling sering disita di X-Ray!).
                  </li>
                  <li>
                    Cairan / gel / madu / parfum / sambal ukuran{" "}
                    <strong>di atas 100 ml</strong> per wadah.
                  </li>
                  <li>
                    Air Zamzam botolan pribadi dalam tas kabin (botol &gt;100 ml
                    dilarang masuk kabin; galon 5L resmi masuk bagasi khusus).
                  </li>
                </ul>
              </div>
              <div className="bg-white rounded-2xl border border-emerald-200 p-4 space-y-1.5">
                <p className="font-bold text-[#0b4f3a] flex items-center gap-1.5">
                  <Luggage className="w-4 h-4" />
                  ✅ WAJIB di Tas Kabin (Maks 7 kg) &amp; Jatah Maskapai
                </p>
                <ul className="list-disc pl-4 space-y-1 text-[#17231e]">
                  <li>
                    <strong>Powerbank (maks 20.000 mAh / 100 Wh)</strong> &amp;
                    baterai cadangan WAJIB di kabin (dilarang di bagasi bawah).
                  </li>
                  <li>
                    Paspor, uang, obat pribadi + resep dokter, dan 1 set kain
                    ihram/baju ganti (jaga-jaga koper telat).
                  </li>
                  <li>
                    <strong>Garuda / Saudia / Lion / Emirates:</strong> Bagasi
                    tercatat umumnya 23–30 kg + 1 galon resmi{" "}
                    <strong>Air Zamzam 5 Liter</strong> (gratis khusus visa
                    Haji/Umroh sesuai kebijakan maskapai).
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SAUDI_SIM_PROVIDERS.map((p) => (
              <div
                key={p.name}
                className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-base text-[#0b4f3a]">
                    {p.name}
                  </h3>
                  <span className="text-xs font-mono font-bold text-[#8a6518]">
                    {p.price}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#17231e]">
                  <strong>Sinyal:</strong> {p.coverage}
                </p>
                <p className="text-xs text-[#52635c] bg-[#faf8f3] p-3 rounded-xl">
                  <strong>Tips:</strong> {p.tip}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
            <h2 className="font-bold text-base text-[#17231e]">
              Aplikasi Wajib &amp; Tips Komunikasi di Arab Saudi
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-[#52635c]">
              <li>
                <strong className="text-[#17231e]">Nusuk (نُسك):</strong>{" "}
                Wajib diinstal untuk pendaftaran &amp; pengecekan izin masuk{" "}
                <strong>Raudhah (Tasreh)</strong> di Masjid Nabawi serta jadwal
                Umroh resmi.
              </li>
              <li>
                <strong className="text-[#17231e]">
                  WhatsApp Call di Arab Saudi:
                </strong>{" "}
                Chat &amp; Voice Note WhatsApp berjalan normal, namun panggilan
                suara/video WA sering dibatasi oleh jaringan lokal Saudi (STC/Mobily/Zain).
                Gunakan Voice Note WA, Google Meet, atau Botim/FaceTime bila
                ingin video call dengan keluarga.
              </li>
              <li>
                <strong className="text-[#17231e]">
                  Tawakkalna &amp; Google Maps Offline:
                </strong>{" "}
                Unduh peta offline area Makkah &amp; Madinah di Google Maps
                sebelum berangkat agar navigasi tetap lancar meski kuota menipis.
              </li>
            </ul>
          </div>
        </div>
      ) : null}

      {/* TAB 4: KALKULATOR TABUNGAN UMROH & HAJI */}
      {tab === "tabungan" ? (
        <div className="max-w-2xl bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-5">
          <div>
            <h2 className="font-bold text-lg text-[#17231e] flex items-center gap-2">
              <PiggyBank className="w-5 h-5 text-[#0b4f3a]" />
              Kalkulator Rencana Tabungan Umroh &amp; Haji
            </h2>
            <p className="text-xs text-[#52635c]">
              Hitung berapa tabungan per bulan &amp; per hari untuk mewujudkan
              niat ke Baitullah.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { name: "Umroh Reguler", cost: 32000000 },
              { name: "Umroh Plus Turki", cost: 45000000 },
              { name: "Setoran Awal Porsi Haji", cost: 25000000 },
              { name: "Pelunasan Haji Reguler", cost: 60000000 },
            ].map((pr) => (
              <button
                key={pr.name}
                type="button"
                onClick={() => {
                  setPackagePreset(pr.name);
                  setTargetCostIdr(pr.cost);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  packagePreset === pr.name
                    ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                    : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5]"
                }`}
              >
                {pr.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="font-bold text-[#52635c] block mb-1">
                Target Biaya (Rp)
              </label>
              <input
                type="number"
                value={targetCostIdr}
                onChange={(e) =>
                  setTargetCostIdr(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] font-mono font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-[#52635c] block mb-1">
                Tabungan Saat Ini (Rp)
              </label>
              <input
                type="number"
                value={currentSavedIdr}
                onChange={(e) =>
                  setCurrentSavedIdr(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] font-mono font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-[#52635c] block mb-1">
                Target Waktu (Bulan)
              </label>
              <input
                type="number"
                min={1}
                value={monthsLeft}
                onChange={(e) =>
                  setMonthsLeft(Math.max(1, Number(e.target.value) || 1))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] font-mono font-bold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-[#52635c]">Progres Tabungan</span>
              <span className="text-[#0b4f3a]">{savingsPct}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-emerald-100 overflow-hidden">
              <div
                className="h-full bg-[#0b4f3a] transition-all"
                style={{ width: `${savingsPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4">
              <span className="text-xs font-semibold text-[#52635c] block">
                Tabungan per Bulan
              </span>
              <span className="text-xl font-mono font-extrabold text-[#0b4f3a]">
                Rp {perMonthIdr.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="bg-[#f6ecd2]/70 border border-[#e5c774] rounded-2xl p-4">
              <span className="text-xs font-semibold text-[#6e5010] block">
                Setara Sisihkan per Hari
              </span>
              <span className="text-xl font-mono font-extrabold text-[#7a5811]">
                Rp {perDayIdr.toLocaleString("id-ID")} / hari
              </span>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 5: BACKUP & RESTORE DATA PRIBADI JSON */}
      {tab === "backup" ? (
        <div className="max-w-2xl bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-4">
          <h2 className="font-bold text-lg text-[#17231e] flex items-center gap-2">
            <DatabaseBackup className="w-5 h-5 text-[#0b4f3a]" />
            Backup &amp; Pulihkan Semua Data Pribadi
          </h2>
          <p className="text-xs sm:text-sm text-[#52635c] leading-relaxed">
            Seluruh data pribadi Anda (Kartu ID, Titipan Doa, Jurnal, Pengeluaran
            Budget, Jadwal Obat, Pintu Tersimpan, Checklist &amp; Brankas
            Dokumen) dapat dicadangkan ke 1 file <code>.json</code> agar aman
            bila Anda mengganti HP atau membersihkan browser.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={handleExportBackup}
              className="flex-1 py-3 px-4 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Unduh Backup (.json)
            </button>

            <label className="flex-1 py-3 px-4 rounded-xl bg-[#f6ecd2] hover:bg-[#efe0b8] text-[#7a5811] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Pulihkan dari File (.json)</span>
              <input
                type="file"
                accept="application/json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>
          </div>

          {backupMsg ? (
            <p className="text-xs font-bold text-[#0b4f3a] bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{backupMsg}</span>
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Fullscreen Document Preview Modal */}
      {previewDoc ? (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#17231e]">
                {previewDoc.docType} — {previewDoc.label}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-lg bg-red-50 text-red-700 cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewDoc.imageDataUrl}
              alt={previewDoc.label}
              className="w-full max-h-[75vh] object-contain rounded-xl"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function PersiapanPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-[#52635c]">
          Memuat halaman persiapan...
        </div>
      }
    >
      <PersiapanContent />
    </Suspense>
  );
}
