"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  Battery,
  Building2,
  CheckCircle2,
  ExternalLink,
  Layers,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  Navigation,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Users,
} from "lucide-react";
import type { MeetingPoint, PilgrimLocation, TrackingSnapshot } from "@/types/tracking";

const AdminTrackingMap = dynamic(
  () => import("@/components/AdminTrackingMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[380px] sm:h-[440px] rounded-2xl bg-[#f0ece3] animate-pulse flex items-center justify-center text-sm text-[#52635c]">
        Memuat peta interaktif...
      </div>
    ),
  }
);

const MEETING_PRESETS = [
  {
    title: "Pelataran Pintu King Fahd (79)",
    building: "Masjidil Haram",
    floor: "Lantai Dasar / Mataf / Halaman",
    gateOrLandmark: "Pintu King Fahd (79)",
    lat: 21.42162,
    lng: 39.82468,
    description: "Berkumpul di pelataran luar Pintu 79 depan area Menara Zamzam.",
  },
  {
    title: "Halaman Menara Zamzam (Clock Tower)",
    building: "Menara Zamzam / Abraj Al Bait",
    floor: "Lantai Dasar / Mataf / Halaman",
    gateOrLandmark: "Lobi Depan Clock Tower",
    lat: 21.41895,
    lng: 39.8257,
    description: "Berkumpul di depan lobi utama Abraj Al Bait / Pullman Zamzam.",
  },
  {
    title: "Pelataran Pintu 21 Masjid Nabawi",
    building: "Masjid Nabawi",
    floor: "Lantai Dasar / Mataf / Halaman",
    gateOrLandmark: "Pintu King Fahd (21) - Utara",
    lat: 24.4694,
    lng: 39.6111,
    description: "Berkumpul di bawah payung besar depan Pintu 21 Masjid Nabawi.",
  },
];

function timeAgo(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec} dtk lalu`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} mnt lalu`;
  const hrs = Math.floor(mins / 60);
  return `${hrs} jam lalu`;
}

export default function AdminPage() {
  const [adminPin, setAdminPin] = useState<string>("");
  const [pinInput, setPinInput] = useState<string>("");
  const [authenticated, setAuthenticated] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>("");
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  const [snapshot, setSnapshot] = useState<TrackingSnapshot | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "sos" | "normal">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [photoModal, setPhotoModal] = useState<{ name: string; src: string } | null>(null);
  const [meetingFormOpen, setMeetingFormOpen] = useState<boolean>(false);
  const [meetingMsg, setMeetingMsg] = useState<string>("");

  // Restore session PIN if previously unlocked in this browser tab
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("manasik_admin_pin");
      if (saved) {
        setAdminPin(saved);
        setAuthenticated(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchSnapshot = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/tracking", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as TrackingSnapshot;
        setSnapshot(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    void fetchSnapshot();
    const interval = setInterval(() => {
      void fetchSnapshot();
    }, 10000);
    return () => clearInterval(interval);
  }, [authenticated, fetchSnapshot]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || "PIN Admin tidak valid.");
        return;
      }
      setAdminPin(pinInput.trim());
      setAuthenticated(true);
      try {
        sessionStorage.setItem("manasik_admin_pin", pinInput.trim());
      } catch {
        // ignore
      }
    } catch {
      setAuthError("Gagal menghubungi server autentikasi.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setAdminPin("");
    setPinInput("");
    try {
      sessionStorage.removeItem("manasik_admin_pin");
    } catch {
      // ignore
    }
  };

  const markStatus = async (id: string, status: PilgrimLocation["status"]) => {
    await fetch("/api/tracking", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await fetchSnapshot();
  };

  const removePilgrim = async (id: string) => {
    await fetch("/api/tracking", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "delete", adminPin }),
    });
    await fetchSnapshot();
  };

  const applyMeetingPreset = async (preset: (typeof MEETING_PRESETS)[number]) => {
    setMeetingMsg("Menyimpan titik kumpul...");
    const res = await fetch("/api/tracking/meeting", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...preset,
        groupCode: "KLOTER-12",
        adminPin,
      }),
    });
    if (res.ok) {
      setMeetingMsg(`Titik kumpul diperbarui ke: ${preset.title}`);
      await fetchSnapshot();
    } else {
      setMeetingMsg("Gagal menyimpan titik kumpul.");
    }
  };

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto py-8">
        <div className="bg-white rounded-3xl border border-[#e5e0d5] p-6 sm:p-8 shadow-sm space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#0b4f3a] text-[#e5c774] flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div className="text-center space-y-1">
            <h1 className="text-xl font-bold text-[#17231e]">
              Login Admin / Muthawwif
            </h1>
            <p className="text-sm text-[#52635c]">
              Masukkan PIN Admin untuk memantau peta live rombongan &amp; sinyal
              SOS jamaah tersesat.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#52635c] mb-1.5">
                PIN Admin
              </label>
              <input
                type="password"
                inputMode="numeric"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Masukkan PIN Admin"
                className="w-full px-4 py-3 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-center text-lg tracking-widest font-mono focus:outline-none focus:border-[#0b4f3a]"
                required
              />
            </div>

            {authError ? (
              <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-xl text-center">
                {authError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
            >
              {authLoading ? "Memverifikasi..." : "Masuk Dashboard Admin"}
            </button>
          </form>

          <div className="bg-[#f6ecd2]/70 border border-[#e5c774] rounded-xl p-3.5 text-xs text-[#6e5010] space-y-1">
            <p className="font-bold">Info Uji Coba / Default PIN:</p>
            <p>
              PIN default demo adalah <strong className="font-mono">1447</strong>.
              Untuk produksi, ubah melalui Environment Variable{" "}
              <code className="font-mono bg-white/70 px-1 rounded">ADMIN_PIN</code>{" "}
              di pengaturan Vercel.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const pilgrims = snapshot?.pilgrims ?? [];
  const sosPilgrims = pilgrims.filter((p) => p.status === "sos");

  const filteredPilgrims = pilgrims.filter((p) => {
    if (statusFilter === "sos" && p.status !== "sos") return false;
    if (statusFilter === "normal" && p.status === "sos") return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.groupCode.toLowerCase().includes(q) ||
      p.building.toLowerCase().includes(q) ||
      p.floor.toLowerCase().includes(q) ||
      (p.gateOrLandmark || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-[#0b4f3a]" />
            Dashboard Admin / Muthawwif
          </h1>
          <p className="text-sm text-[#52635c]">
            Pantau posisi GPS, gedung, lantai, dan sinyal SOS seluruh jamaah secara
            real-time (auto-refresh 10 detik).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchSnapshot()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#e5e0d5] text-sm font-semibold hover:border-[#0b4f3a] cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setMeetingFormOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b4f3a] text-white text-sm font-semibold hover:bg-[#0f6b4e] cursor-pointer"
          >
            <MapPin className="w-4 h-4" />
            <span>Atur Titik Kumpul</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 text-red-700 border border-red-200 text-sm font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* SOS Urgent Banner */}
      {sosPilgrims.length > 0 ? (
        <div className="bg-red-600 text-white rounded-2xl p-5 shadow-md flex flex-col md:flex-row md:items-center md:justify-between gap-4 sos-pulse">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-7 h-7 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-extrabold text-lg">
                PERINGATAN: {sosPilgrims.length} Jamaah Membutuhkan Bantuan (SOS)!
              </h2>
              <p className="text-sm text-red-100">
                {sosPilgrims
                  .map(
                    (p) =>
                      `${p.name} (${p.building} • ${p.floor}${
                        p.gateOrLandmark ? ` • ${p.gateOrLandmark}` : ""
                      })`
                  )
                  .join(" | ")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setStatusFilter("sos");
              setSelectedId(sosPilgrims[0].id);
            }}
            className="px-4 py-2.5 rounded-xl bg-white text-red-700 font-bold text-sm shrink-0 cursor-pointer"
          >
            Fokus Peta ke SOS
          </button>
        </div>
      ) : null}

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4">
          <p className="text-xs font-semibold text-[#52635c] flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#0b4f3a]" /> Total Jamaah Terpantau
          </p>
          <p className="text-2xl font-extrabold text-[#17231e] mt-1">
            {pilgrims.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-red-200 p-4">
          <p className="text-xs font-semibold text-red-700 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" /> Sedang SOS / Tersesat
          </p>
          <p className="text-2xl font-extrabold text-red-600 mt-1">
            {sosPilgrims.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4">
          <p className="text-xs font-semibold text-[#52635c] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" /> Status Aman
          </p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">
            {pilgrims.length - sosPilgrims.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4">
          <p className="text-xs font-semibold text-[#52635c]">Mode Penyimpanan</p>
          <p className="text-sm font-bold text-[#0b4f3a] mt-1.5">
            {snapshot?.storageMode === "redis"
              ? "Cloud Redis (Persisten)"
              : "Demo In-Memory (Siap ENV Redis)"}
          </p>
        </div>
      </div>

      {snapshot?.storageMode === "memory" ? (
        <div className="bg-amber-50/90 border border-amber-200 rounded-2xl px-4 py-3 text-xs text-amber-950">
          <strong>Info Deployment Vercel:</strong> Saat ini tracking berjalan
          pada mode demo in-memory (siap diuji langsung). Untuk sinkronisasi
          persisten antar puluhan HP jamaah di produksi Vercel, cukup tambahkan{" "}
          <code className="font-mono bg-white px-1 rounded">
            UPSTASH_REDIS_REST_URL
          </code>{" "}
          &amp;{" "}
          <code className="font-mono bg-white px-1 rounded">
            UPSTASH_REDIS_REST_TOKEN
          </code>{" "}
          di Environment Variables Vercel — kode sudah otomatis mendukungnya.
        </div>
      ) : null}

      {/* Meeting Point Quick Setter */}
      {meetingFormOpen ? (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-blue-950">
              Pilih Titik Kumpul Rombongan (Langsung Tampil di HP Jamaah)
            </h3>
            <button
              type="button"
              onClick={() => setMeetingFormOpen(false)}
              className="text-xs font-bold text-blue-800 underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {MEETING_PRESETS.map((preset) => (
              <button
                key={preset.title}
                type="button"
                onClick={() => void applyMeetingPreset(preset)}
                className="text-left p-3.5 rounded-xl bg-white border border-blue-200 hover:border-blue-600 transition-colors cursor-pointer"
              >
                <p className="font-bold text-sm text-blue-950">{preset.title}</p>
                <p className="text-xs text-blue-800 mt-0.5">
                  {preset.building} • {preset.gateOrLandmark}
                </p>
              </button>
            ))}
          </div>
          {meetingMsg ? (
            <p className="text-xs font-semibold text-blue-900">{meetingMsg}</p>
          ) : null}
        </div>
      ) : null}

      {/* Live Map */}
      <div className="bg-white rounded-3xl border border-[#e5e0d5] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="font-bold text-base text-[#17231e]">
            Peta Live Lokasi Jamaah
          </h2>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-red-700">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> SOS
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-800">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0b4f3a]" /> Aman
            </span>
            <span className="inline-flex items-center gap-1.5 text-blue-700">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-700" /> Titik
              Kumpul
            </span>
          </div>
        </div>
        <AdminTrackingMap
          pilgrims={filteredPilgrims}
          meetingPoint={snapshot?.meetingPoint ?? null}
          selectedPilgrimId={selectedId}
          onSelectPilgrim={(id) => setSelectedId(id)}
        />
      </div>

      {/* Filters & Pilgrim Cards */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#52635c] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama jamaah, gedung, lantai (mis. Lantai 2), atau nomor pintu..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#e5e0d5] text-sm focus:outline-none focus:border-[#0b4f3a]"
            />
          </div>

          <div className="inline-flex rounded-xl bg-white border border-[#e5e0d5] p-1">
            {[
              { id: "all", label: `Semua (${pilgrims.length})` },
              { id: "sos", label: `SOS (${sosPilgrims.length})` },
              {
                id: "normal",
                label: `Aman (${pilgrims.length - sosPilgrims.length})`,
              },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() =>
                  setStatusFilter(f.id as "all" | "sos" | "normal")
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  statusFilter === f.id
                    ? "bg-[#0b4f3a] text-white"
                    : "text-[#52635c]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPilgrims.map((p) => {
            const isSos = p.status === "sos";
            const isSelected = selectedId === p.id;
            const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
            const waPhone = (p.phone || "").replace(/[^0-9]/g, "");

            return (
              <div
                key={p.id}
                className={`rounded-2xl border p-5 space-y-3.5 transition-all ${
                  isSos
                    ? "bg-red-50/70 border-red-300 shadow-sm"
                    : isSelected
                      ? "bg-emerald-50/60 border-[#0b4f3a]"
                      : "bg-white border-[#e5e0d5]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-base text-[#17231e]">
                        {p.name}
                      </h3>
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#faf8f3] border border-[#e5e0d5]">
                        {p.groupCode}
                      </span>
                      {p.isDemo ? (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">
                          Data Demo
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-[#52635c] mt-0.5">
                      {p.kloter ? `${p.kloter} • ` : ""}
                      {p.hotel ? `${p.hotel} • ` : ""}
                      Update {timeAgo(p.updatedAt)}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-extrabold uppercase shrink-0 ${
                      isSos
                        ? "bg-red-600 text-white"
                        : p.status === "found"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {isSos
                      ? "SOS TERSESAT"
                      : p.status === "found"
                        ? "Ditemukan"
                        : "Aman"}
                  </span>
                </div>

                {/* Highlighted Building + Floor Detection Box */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-white/90 rounded-xl p-3 border border-[#e5e0d5]">
                  <div>
                    <p className="text-[11px] font-bold text-[#52635c] flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-[#0b4f3a]" />
                      Gedung / Zona
                    </p>
                    <p className="text-sm font-bold text-[#17231e] mt-0.5">
                      {p.building}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold text-[#52635c] flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-[#c89b3c]" />
                      Posisi Lantai
                    </p>
                    <p className="text-sm font-extrabold text-[#8a6518] mt-0.5">
                      {p.floor}
                    </p>
                    <p className="text-[10px] text-[#52635c]">
                      Sumber:{" "}
                      {p.floorSource === "manual"
                        ? "Konfirmasi Jamaah"
                        : p.floorSource === "altitude"
                          ? "Estimasi Altitude GPS"
                          : "GPS Datar"}
                    </p>
                  </div>
                </div>

                {/* Landmark / Altitude / Battery details */}
                <div className="space-y-1.5 text-xs text-[#17231e]">
                  {p.gateOrLandmark ? (
                    <p>
                      <strong>Pintu / Patokan:</strong> {p.gateOrLandmark}
                    </p>
                  ) : null}
                  {p.estimatedFloorFromAltitude ? (
                    <p className="text-[#52635c]">
                      <strong>Sensor Ketinggian:</strong>{" "}
                      {p.estimatedFloorFromAltitude}
                      {p.accuracy ? ` (Akurasi GPS ±${Math.round(p.accuracy)}m)` : ""}
                    </p>
                  ) : null}
                  {p.batteryLevel !== null && p.batteryLevel !== undefined ? (
                    <p className="inline-flex items-center gap-1 text-[#52635c]">
                      <Battery className="w-3.5 h-3.5" />
                      Baterai HP: <strong>{p.batteryLevel}%</strong>
                    </p>
                  ) : null}
                  {p.note ? (
                    <p className="bg-white/80 border border-[#e5e0d5] rounded-lg p-2.5 italic text-[#17231e]">
                      &ldquo;{p.note}&rdquo;
                    </p>
                  ) : null}
                </div>

                {p.photoDataUrl ? (
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setPhotoModal({ name: p.name, src: p.photoDataUrl! })
                      }
                      className="inline-flex items-center gap-2 text-xs font-bold text-[#0b4f3a] underline cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.photoDataUrl}
                        alt={`Foto lokasi ${p.name}`}
                        className="w-16 h-12 object-cover rounded-lg border border-[#e5e0d5]"
                      />
                      <span>Lihat Foto Lokasi Sekitar</span>
                    </button>
                  </div>
                ) : null}

                {/* Quick Admin Actions */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold hover:bg-[#0f6b4e] cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Fokus Peta
                  </button>

                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#e5e0d5] text-xs font-bold text-[#17231e] hover:border-[#0b4f3a]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Rute Maps
                  </a>

                  {waPhone ? (
                    <a
                      href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                        `Assalamu'alaikum ${p.name}, saya Muthawwif sedang menuju lokasi Anda di ${p.building} (${p.floor}). Tetap tenang di tempat ya.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                  ) : null}

                  {isSos ? (
                    <button
                      type="button"
                      onClick={() => void markStatus(p.id, "found")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Tandai Ditemukan
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void markStatus(p.id, "sos")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold cursor-pointer"
                    >
                      Test SOS
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void removePilgrim(p.id)}
                    aria-label={`Hapus ${p.name}`}
                    className="ml-auto p-2 rounded-xl text-[#52635c] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Photo Preview Modal */}
      {photoModal ? (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setPhotoModal(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm">
                Foto Lokasi Sekitar — {photoModal.name}
              </h3>
              <button
                type="button"
                onClick={() => setPhotoModal(null)}
                className="text-xs font-bold text-red-600 cursor-pointer"
              >
                Tutup
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoModal.src}
              alt={photoModal.name}
              className="w-full rounded-xl max-h-[70vh] object-contain"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
