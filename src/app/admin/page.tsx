"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  BatteryLow,
  Battery,
  Building2,
  Bus,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Layers,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  MessageCircle,
  Navigation,
  Plus,
  QrCode,
  Radar,
  RefreshCw,
  Search,
  ShieldAlert,
  Timer,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  WifiOff,
} from "lucide-react";
import MuthawwifChatModal from "@/components/MuthawwifChatModal";
import QrCodeBox from "@/components/QrCodeBox";
import { playChatNotificationChime } from "@/lib/chat-notify";
import { formatDistance, haversineDistanceMeters } from "@/lib/geo";
import type { ChatThreadSummary } from "@/types/chat";
import type { PilgrimLocation, TrackingSnapshot } from "@/types/tracking";
import type { GroupAnnouncement } from "@/lib/announcements-store";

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

function playSosAlarm() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    [880, 660, 880, 660].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.22;
      gain.gain.setValueAtTime(0.01, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.01, start + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.21);
    });
  } catch {
    // Web Audio blocked
  }
}

function getMinutesSince(iso: string): number {
  return Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  );
}

function timeAgo(iso: string): string {
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  );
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
  const [announcements, setAnnouncements] = useState<GroupAnnouncement[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<
    "all" | "sos" | "warn" | "chat" | "normal"
  >("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [photoModal, setPhotoModal] = useState<{
    name: string;
    src: string;
  } | null>(null);

  // Two-Way SOS Chat State
  const [chatThreads, setChatThreads] = useState<
    Record<string, ChatThreadSummary>
  >({});
  const [totalUnreadChats, setTotalUnreadChats] = useState<number>(0);
  const [activeChatPilgrimId, setActiveChatPilgrimId] = useState<string | null>(
    null
  );
  const [chatAlertMuted, setChatAlertMuted] = useState<boolean>(false);
  const prevTotalUnreadRef = useRef<number | null>(null);

  // Admin Alarm Audio
  const [alarmEnabled, setAlarmEnabled] = useState<boolean>(true);
  const seenSosIdsRef = useRef<Set<string>>(new Set());
  const firstLoadRef = useRef<boolean>(true);

  // Admin panels
  const [activePanel, setActivePanel] = useState<
    "none" | "meeting" | "qr" | "announcements" | "bus" | "rundown"
  >("none");
  const [seedingDemo, setSeedingDemo] = useState<boolean>(false);
  const [meetingMsg, setMeetingMsg] = useState<string>("");

  // Rundown Harian Rombongan & Timer Batas Waktu Kumpul Bus
  const [rundownItems, setRundownItems] = useState<
    { id: string; time: string; activity: string; dresscode: string }[]
  >([
    {
      id: "rd-1",
      time: "07:00 WAS",
      activity: "Kumpul di Lobi Hotel — Ziarah Kota (Masjid Quba & Uhud)",
      dresscode: "Seragam Batik Rombongan & ID Card",
    },
    {
      id: "rd-2",
      time: "13:30 WAS",
      activity: "Kumpul Pintu 25 — Persiapan Masuk Raudhah (Siapkan Nusuk)",
      dresscode: "Pakaian Sholat Rapi & Tas Kecil",
    },
  ]);
  const [rdTime, setRdTime] = useState("08:00 WAS");
  const [rdActivity, setRdActivity] = useState("");
  const [rdDress, setRdDress] = useState("");
  const [rdCopied, setRdCopied] = useState(false);

  const [gatherLabel, setGatherLabel] = useState(
    "Batas Kumpul Bus di Jabal Rahmah"
  );
  const [gatherSecondsLeft, setGatherSecondsLeft] = useState<number>(0);
  const [gatherRunning, setGatherRunning] = useState<boolean>(false);

  // Geofence radius in meters (0 = off) & Bus roll-call checked IDs
  const [geofenceMeters, setGeofenceMeters] = useState<number>(600);
  const [boardedIds, setBoardedIds] = useState<string[]>([]);

  // QR Group Join builder
  const [qrGroup, setQrGroup] = useState("KLOTER-12");
  const [qrHotelMakkah, setQrHotelMakkah] = useState("Pullman Zamzam Makkah");
  const [qrHotelMadinah, setQrHotelMadinah] = useState(
    "Anwar Al Madinah Mövenpick"
  );
  const [qrGuideName, setQrGuideName] = useState("Ust. Pembimbing");
  const [qrGuidePhone, setQrGuidePhone] = useState("+6281200000000");
  const [qrCopied, setQrCopied] = useState(false);

  // Announcement form
  const [annTitle, setAnnTitle] = useState("");
  const [annTime, setAnnTime] = useState("");
  const [annMessage, setAnnMessage] = useState("");
  const [annPriority, setAnnPriority] = useState<"normal" | "penting">("penting");
  const [annStatus, setAnnStatus] = useState("");
  const [waTplCopied, setWaTplCopied] = useState<string | null>(null);

  // Load persisted rundown & tick gathering countdown timer
  useEffect(() => {
    try {
      const savedRd = localStorage.getItem("manasik_admin_rundown_v1");
      if (savedRd) setRundownItems(JSON.parse(savedRd));
    } catch {}
  }, []);

  useEffect(() => {
    if (!gatherRunning) return;
    const id = setInterval(() => {
      setGatherSecondsLeft((prev) => {
        if (prev <= 1) {
          setGatherRunning(false);
          playSosAlarm();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [gatherRunning]);

  const startGatherTimer = (mins: number) => {
    setGatherSecondsLeft(mins * 60);
    setGatherRunning(true);
  };

  const addRundownItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rdActivity.trim()) return;
    const next = [
      ...rundownItems,
      {
        id: `rd-${Date.now()}`,
        time: rdTime.trim() || "07:00 WAS",
        activity: rdActivity.trim(),
        dresscode: rdDress.trim() || "-",
      },
    ];
    setRundownItems(next);
    setRdActivity("");
    setRdDress("");
    try {
      localStorage.setItem("manasik_admin_rundown_v1", JSON.stringify(next));
    } catch {}
  };

  const deleteRundownItem = (id: string) => {
    const next = rundownItems.filter((x) => x.id !== id);
    setRundownItems(next);
    try {
      localStorage.setItem("manasik_admin_rundown_v1", JSON.stringify(next));
    } catch {}
  };

  const copyRundownForWa = () => {
    const txt = `📋 *JADWAL HARIAN ROMBONGAN (${qrGroup})*\n\n${rundownItems
      .map(
        (r, i) =>
          `${i + 1}. *${r.time}* — ${r.activity}\n   👕 Dresscode/Catatan: ${r.dresscode}`
      )
      .join("\n\n")}\n\nMohon hadir 10 menit sebelum jadwal. Jazakumullahu khairan 🤲`;
    navigator.clipboard?.writeText(txt).catch(() => {});
    setRdCopied(true);
    setTimeout(() => setRdCopied(false), 1800);
  };

  const activeGroupName =
    qrGroup.trim() || snapshot?.pilgrims?.[0]?.groupCode || "ROMBONGAN";

  const WA_TEMPLATES = [
    {
      id: "wa-subuh",
      label: "Kumpul Subuh",
      text: `Assalamu'alaikum jamaah ${activeGroupName} 🤲\nMari kita bersiap menuju masjid 45 menit sebelum Adzan Subuh. Jangan lupa bawa kartu ID, kantong sandal & botol minum. Jaga kondisi tubuh ya.`,
    },
    {
      id: "wa-miqat",
      label: "Persiapan Miqat",
      text: `Assalamu'alaikum jamaah ${activeGroupName} 🕌\nBesok pukul 07:00 WAS kita berkumpul di lobi hotel sudah mandi sunnah & berpakaian ihram lengkap untuk mengambil Miqat. Mohon hadir 15 menit lebih awal.`,
    },
    {
      id: "wa-ziarah",
      label: "Ziarah Kota",
      text: `Assalamu'alaikum jamaah ${activeGroupName} 🚌\nHari ini agenda Ziarah (Quba, Jabal Uhud, Pasar Kurma). Kumpul di lobi pukul 07:30 WAS, bus rombongan menunggu di depan lobi. Bawa payung & kacamata hitam.`,
    },
    {
      id: "wa-koper",
      label: "Kumpul Koper H-1",
      text: `Assalamu'alaikum jamaah ${activeGroupName} 🧳\nPengumuman kepulangan: koper besar harap diletakkan di depan pintu kamar masing-masing malam ini pukul 21:00 WAS. Pastikan berat maksimal batas maskapai & tempel stiker rombongan.`,
    },
  ];

  const exportPilgrimsCsv = () => {
    const rows = [
      ["Nama", "Rombongan", "Kloter/Kamar", "Hotel", "Status", "Gedung", "Lantai", "Patokan", "Naik Bus", "Update Terakhir"],
      ...(snapshot?.pilgrims || []).map((p) => [
        p.name,
        p.groupCode,
        p.kloter || "-",
        p.hotel || "-",
        p.status,
        p.building,
        p.floor,
        p.gateOrLandmark || "-",
        boardedIds.includes(p.id) ? "YA" : "BELUM",
        p.updatedAt,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-jamaah-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Check HttpOnly session cookie on mount (stays logged in securely for 7 days across refreshes)
  useEffect(() => {
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.authenticated) {
          setAuthenticated(true);
        }
      })
      .catch(() => {});
  }, []);

  const fetchSnapshot = useCallback(async () => {
    setLoading(true);
    try {
      const [trackRes, annRes, chatRes] = await Promise.all([
        fetch("/api/tracking", { cache: "no-store" }),
        fetch("/api/announcements", { cache: "no-store" }),
        fetch("/api/chat", { cache: "no-store" }),
      ]);

      if (trackRes.ok) {
        const data = (await trackRes.json()) as TrackingSnapshot;
        setSnapshot(data);

        // Trigger SOS audio alarm for newly detected SOS pilgrims
        const currentSos = data.pilgrims.filter((p) => p.status === "sos");
        let hasNewSos = false;
        for (const p of currentSos) {
          const key = `${p.id}:${p.sosTriggeredAt || p.updatedAt}`;
          if (!seenSosIdsRef.current.has(key)) {
            seenSosIdsRef.current.add(key);
            if (!firstLoadRef.current) hasNewSos = true;
          }
        }
        firstLoadRef.current = false;

        if (hasNewSos && alarmEnabled) {
          playSosAlarm();
          if (typeof navigator !== "undefined" && "vibrate" in navigator) {
            navigator.vibrate([250, 120, 250]);
          }
        }
      }

      if (annRes.ok) {
        const annData = await annRes.json();
        setAnnouncements(annData.announcements || []);
      }

      if (chatRes.ok) {
        const chatData = (await chatRes.json()) as {
          threads?: ChatThreadSummary[];
          totalUnreadByMuthawwif?: number;
        };
        const threadMap: Record<string, ChatThreadSummary> = {};
        for (const t of chatData.threads || []) {
          threadMap[t.pilgrimId] = t;
        }
        setChatThreads(threadMap);
        const nextTotalUnread = chatData.totalUnreadByMuthawwif ?? 0;
        setTotalUnreadChats(nextTotalUnread);

        if (
          prevTotalUnreadRef.current !== null &&
          nextTotalUnread > prevTotalUnreadRef.current &&
          !chatAlertMuted
        ) {
          playChatNotificationChime("muthawwif");
        }
        prevTotalUnreadRef.current = nextTotalUnread;
      }
    } finally {
      setLoading(false);
    }
  }, [alarmEnabled, chatAlertMuted]);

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

  const handleLogout = async () => {
    setAuthenticated(false);
    setAdminPin("");
    setPinInput("");
    try {
      sessionStorage.removeItem("manasik_admin_pin");
      await fetch("/api/admin/auth", { method: "DELETE" });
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

  const handleSeedDemo = async () => {
    setSeedingDemo(true);
    try {
      const res = await fetch("/api/tracking", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed_demo", adminPin }),
      });
      if (res.ok) {
        await fetchSnapshot();
      }
    } finally {
      setSeedingDemo(false);
    }
  };

  const applyMeetingPreset = async (preset: (typeof MEETING_PRESETS)[number]) => {
    setMeetingMsg("Menyimpan titik kumpul...");
    const res = await fetch("/api/tracking/meeting", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...preset,
        groupCode: qrGroup || "KLOTER-12",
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

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnnStatus("Mengirim pengumuman...");
    const res = await fetch("/api/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        adminPin,
        groupCode: qrGroup || "KLOTER-12",
        title: annTitle,
        scheduleTime: annTime,
        message: annMessage,
        priority: annPriority,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setAnnouncements(data.announcements || []);
      setAnnTitle("");
      setAnnTime("");
      setAnnMessage("");
      setAnnStatus("Pengumuman berhasil dikirim ke semua jamaah!");
    } else {
      setAnnStatus("Gagal mengirim pengumuman.");
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    const res = await fetch("/api/announcements", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminPin, id }),
    });
    if (res.ok) {
      const data = await res.json();
      setAnnouncements(data.announcements || []);
    }
  };

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://manasik-kit.vercel.app";
  const qrJoinUrl = `${origin}/lacak?group=${encodeURIComponent(
    qrGroup
  )}&hotel=${encodeURIComponent(qrHotelMakkah)}&hotelMadinah=${encodeURIComponent(
    qrHotelMadinah
  )}&guide=${encodeURIComponent(qrGuideName)}&guidePhone=${encodeURIComponent(
    qrGuidePhone
  )}`;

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
              Masukkan PIN Admin untuk memantau peta live rombongan, alarm SOS,
              QR rombongan &amp; papan pengumuman.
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

          <p className="text-[11px] text-center text-[#52635c]">
            Akses terbatas khusus Muthawwif / Pembimbing resmi rombongan.
          </p>
        </div>
      </div>
    );
  }

  const pilgrims = snapshot?.pilgrims ?? [];
  const sosPilgrims = pilgrims.filter((p) => p.status === "sos");

  const isLowBattery = (p: PilgrimLocation) =>
    typeof p.batteryLevel === "number" && p.batteryLevel < 20;
  const isStaleSignal = (p: PilgrimLocation) => getMinutesSince(p.updatedAt) >= 30;
  const getDistanceFromMeeting = (p: PilgrimLocation): number | null => {
    if (!snapshot?.meetingPoint || p.lat === null || p.lng === null) return null;
    return haversineDistanceMeters(
      p.lat,
      p.lng,
      snapshot.meetingPoint.lat,
      snapshot.meetingPoint.lng
    );
  };
  const isOutsideGeofence = (p: PilgrimLocation) => {
    if (geofenceMeters <= 0) return false;
    const d = getDistanceFromMeeting(p);
    return d !== null && d > geofenceMeters;
  };
  const warnPilgrims = pilgrims.filter(
    (p) => isLowBattery(p) || isStaleSignal(p) || isOutsideGeofence(p)
  );
  const chatPilgrims = pilgrims.filter((p) => Boolean(chatThreads[p.id]));
  const unreadByPilgrimId: Record<string, number> = {};
  for (const [pid, thread] of Object.entries(chatThreads)) {
    if (thread.unreadByMuthawwif > 0) {
      unreadByPilgrimId[pid] = thread.unreadByMuthawwif;
    }
  }

  const filteredPilgrims = pilgrims
    .filter((p) => {
      if (statusFilter === "sos" && p.status !== "sos") return false;
      if (
        statusFilter === "warn" &&
        !(isLowBattery(p) || isStaleSignal(p) || isOutsideGeofence(p))
      )
        return false;
      if (statusFilter === "chat" && !chatThreads[p.id]) return false;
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
    })
    .sort((a, b) => {
      if (statusFilter === "chat") {
        const aUnread = chatThreads[a.id]?.unreadByMuthawwif ?? 0;
        const bUnread = chatThreads[b.id]?.unreadByMuthawwif ?? 0;
        if ((aUnread > 0) !== (bUnread > 0)) return bUnread > 0 ? 1 : -1;
        const aTime = new Date(chatThreads[a.id]?.lastMessageAt || 0).getTime();
        const bTime = new Date(chatThreads[b.id]?.lastMessageAt || 0).getTime();
        return bTime - aTime;
      }
      return 0;
    });

  const activeChatPilgrim = activeChatPilgrimId
    ? pilgrims.find((p) => p.id === activeChatPilgrimId) ?? null
    : null;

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
            Pantau GPS, gedung, lantai, baterai, sinyal offline &amp; alarm SOS
            secara real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter("chat")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              totalUnreadChats > 0
                ? "bg-red-600 text-white border-red-600"
                : "bg-white text-[#0b4f3a] border-[#e5e0d5] hover:border-[#0b4f3a]"
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>
              Chat: {totalUnreadChats > 0 ? `${totalUnreadChats} baru` : "0 baru"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setChatAlertMuted((m) => !m)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              !chatAlertMuted
                ? "bg-emerald-50 text-[#0b4f3a] border-emerald-200"
                : "bg-white text-[#52635c] border-[#e5e0d5]"
            }`}
          >
            {!chatAlertMuted ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
            <span>Suara Chat: {!chatAlertMuted ? "ON" : "OFF"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !alarmEnabled;
              setAlarmEnabled(next);
              if (next) playSosAlarm();
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              alarmEnabled
                ? "bg-amber-50 text-amber-900 border-amber-300"
                : "bg-white text-[#52635c] border-[#e5e0d5]"
            }`}
          >
            {alarmEnabled ? (
              <Volume2 className="w-4 h-4 text-amber-700" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
            <span>Alarm SOS: {alarmEnabled ? "ON" : "OFF"}</span>
          </button>

          <button
            type="button"
            onClick={() => void fetchSnapshot()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#e5e0d5] text-xs font-bold hover:border-[#0b4f3a] cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Admin Action Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "meeting", label: "Atur Titik Kumpul", icon: MapPin },
          { id: "qr", label: "QR Gabung Rombongan", icon: QrCode },
          { id: "announcements", label: "Pengumuman & Jadwal", icon: Megaphone },
          { id: "bus", label: "Absensi Bus & Kamar", icon: Bus },
          { id: "rundown", label: "Rundown & Timer Bus", icon: Timer },
        ].map((btn) => {
          const Icon = btn.icon;
          const active = activePanel === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() =>
                setActivePanel(
                  active
                    ? "none"
                    : (btn.id as
                        | "meeting"
                        | "qr"
                        | "announcements"
                        | "bus"
                        | "rundown")
                )
              }
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                active
                  ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                  : "bg-white text-[#17231e] border-[#e5e0d5] hover:border-[#0b4f3a]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{btn.label}</span>
            </button>
          );
        })}

        {/* Geofence Safe Radius Selector */}
        <div className="ml-auto inline-flex items-center gap-1.5 bg-white border border-[#e5e0d5] px-3 py-2 rounded-xl text-xs">
          <Radar className="w-4 h-4 text-[#0b4f3a]" />
          <span className="font-bold text-[#52635c]">Geofence Aman:</span>
          <select
            aria-label="Radius Geofence Zona Aman"
            value={geofenceMeters}
            onChange={(e) => setGeofenceMeters(Number(e.target.value))}
            className="font-bold text-[#0b4f3a] bg-transparent focus:outline-none"
          >
            <option value={0}>Off</option>
            <option value={300}>300 m</option>
            <option value={600}>600 m</option>
            <option value={1000}>1 km</option>
            <option value={2000}>2 km</option>
          </select>
        </div>
      </div>

      {/* PANEL: RUNDOWN HARIAN ROMBONGAN & TIMER BATAS WAKTU KUMPUL */}
      {activePanel === "rundown" ? (
        <div className="bg-white border border-[#e5e0d5] rounded-2xl p-5 space-y-5">
          {/* Timer Batas Waktu Kumpul */}
          <div className="rounded-2xl bg-[#faf8f3] border border-[#e5e0d5] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <Timer className="w-5 h-5 text-[#c89b3c]" />
                Timer Hitung Mundur Batas Waktu Kumpul Bus / Ziarah
              </h3>
              <span className="font-mono text-2xl font-extrabold text-[#0b4f3a]">
                {String(Math.floor(gatherSecondsLeft / 60)).padStart(2, "0")}:
                {String(gatherSecondsLeft % 60).padStart(2, "0")}
              </span>
            </div>
            <input
              type="text"
              value={gatherLabel}
              onChange={(e) => setGatherLabel(e.target.value)}
              placeholder="Kegiatan (mis. Batas kumpul di Jabal Rahmah)"
              className="w-full px-3 py-2 rounded-xl border border-[#e5e0d5] bg-white text-xs font-semibold"
            />
            <div className="flex flex-wrap gap-2">
              {[10, 15, 20, 30, 45].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => startGatherTimer(m)}
                  className="px-3 py-1.5 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold cursor-pointer"
                >
                  Mulai {m} Menit
                </button>
              ))}
              {gatherRunning ? (
                <button
                  type="button"
                  onClick={() => {
                    setGatherRunning(false);
                    setGatherSecondsLeft(0);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold cursor-pointer"
                >
                  Hentikan
                </button>
              ) : null}
            </div>
          </div>

          {/* Jadwal Harian / Rundown Kloter */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <CalendarClock className="w-5 h-5 text-[#0b4f3a]" />
                Rundown / Jadwal Harian Rombongan ({rundownItems.length})
              </h3>
              <button
                type="button"
                onClick={copyRundownForWa}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f6ecd2] text-[#7a5811] text-xs font-bold cursor-pointer"
              >
                {rdCopied ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {rdCopied ? "Disalin ke WA!" : "Salin Rundown untuk Grup WA"}
              </button>
            </div>

            <form
              onSubmit={addRundownItem}
              className="grid grid-cols-1 sm:grid-cols-4 gap-2"
            >
              <input
                type="text"
                value={rdTime}
                onChange={(e) => setRdTime(e.target.value)}
                placeholder="Jam (07:30 WAS)"
                className="px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs font-mono font-bold"
              />
              <input
                type="text"
                required
                value={rdActivity}
                onChange={(e) => setRdActivity(e.target.value)}
                placeholder="Agenda kegiatan & lokasi kumpul"
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={rdDress}
                  onChange={(e) => setRdDress(e.target.value)}
                  placeholder="Dresscode"
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold cursor-pointer shrink-0"
                  aria-label="Tambah agenda"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </form>

            <div className="space-y-2">
              {rundownItems.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-[#e5e0d5] bg-[#faf8f3] p-3 flex items-start justify-between gap-2"
                >
                  <div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#0b4f3a]">
                      <Clock className="w-3 h-3" /> {r.time}
                    </span>
                    <p className="font-bold text-xs sm:text-sm text-[#17231e]">
                      {r.activity}
                    </p>
                    <p className="text-[11px] text-[#8a6518]">
                      Dresscode/Catatan: {r.dresscode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteRundownItem(r.id)}
                    className="p-1 text-[#52635c] hover:text-red-600 cursor-pointer"
                    aria-label="Hapus agenda"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* PANEL: ABSENSI BUS DIGITAL & DIREKTORI KAMAR */}
      {activePanel === "bus" ? (
        <div className="bg-white border border-[#e5e0d5] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <Bus className="w-5 h-5 text-[#0b4f3a]" />
                Absensi Naik Bus (Roll-Call) &amp; Direktori Kamar Hotel
              </h3>
              <p className="text-xs text-[#52635c]">
                Sudah di bus:{" "}
                <strong className="text-[#0b4f3a]">
                  {pilgrims.filter((p) => boardedIds.includes(p.id)).length} /{" "}
                  {pilgrims.length} jamaah
                </strong>
                {pilgrims.length -
                  pilgrims.filter((p) => boardedIds.includes(p.id)).length >
                0
                  ? ` • Belum naik: ${pilgrims
                      .filter((p) => !boardedIds.includes(p.id))
                      .map((p) => p.name)
                      .join(", ")}`
                  : " • Semua jamaah sudah lengkap di bus!"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={exportPilgrimsCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Ekspor CSV
              </button>
              <button
                type="button"
                onClick={() => setBoardedIds([])}
                className="px-3 py-1.5 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-xs font-bold cursor-pointer"
              >
                Reset Absensi
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left border-collapse min-w-[520px]">
              <thead>
                <tr className="border-b border-[#e5e0d5] text-[#52635c]">
                  <th className="py-2 pr-2 font-bold">Naik Bus</th>
                  <th className="py-2 px-2 font-bold">Nama Jamaah</th>
                  <th className="py-2 px-2 font-bold">Kloter / Kamar</th>
                  <th className="py-2 px-2 font-bold">Hotel</th>
                  <th className="py-2 pl-2 font-bold">Posisi Terakhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ece3]">
                {pilgrims.map((p) => {
                  const boarded = boardedIds.includes(p.id);
                  return (
                    <tr
                      key={`bus-${p.id}`}
                      className={boarded ? "bg-emerald-50/60" : ""}
                    >
                      <td className="py-2.5 pr-2">
                        <input
                          type="checkbox"
                          checked={boarded}
                          onChange={() =>
                            setBoardedIds((prev) =>
                              prev.includes(p.id)
                                ? prev.filter((x) => x !== p.id)
                                : [...prev, p.id]
                            )
                          }
                          className="w-5 h-5 accent-[#0b4f3a] cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-2 font-bold text-[#17231e]">
                        {p.name}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-xs text-[#0b4f3a]">
                        {p.kloter || p.groupCode}
                      </td>
                      <td className="py-2.5 px-2 text-[#52635c]">
                        {p.hotel || "-"}
                      </td>
                      <td className="py-2.5 pl-2 text-xs text-[#52635c]">
                        {p.building} ({p.floor})
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* PANEL: MEETING POINT */}
      {activePanel === "meeting" ? (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-sm text-blue-950">
            Pilih Titik Kumpul Rombongan (Langsung Tampil di HP Jamaah)
          </h3>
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

      {/* PANEL: QR CODE GABUNG ROMBONGAN */}
      {activePanel === "qr" ? (
        <div className="bg-white border border-[#e5e0d5] rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-7 space-y-3">
            <h3 className="font-bold text-base text-[#17231e] flex items-center gap-2">
              <QrCode className="w-5 h-5 text-[#0b4f3a]" />
              QR Code Gabung Rombongan (Ramah Lansia)
            </h3>
            <p className="text-xs text-[#52635c]">
              Minta jamaah scan QR ini pakai kamera HP — Kode Rombongan, Hotel
              Makkah/Madinah, dan kontak Muthawwif otomatis terisi di HP mereka!
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={qrGroup}
                onChange={(e) => setQrGroup(e.target.value.toUpperCase())}
                placeholder="Kode Rombongan (KLOTER-12)"
                className="px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs font-mono font-bold"
              />
              <input
                type="text"
                value={qrHotelMakkah}
                onChange={(e) => setQrHotelMakkah(e.target.value)}
                placeholder="Hotel Makkah"
                className="px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs"
              />
              <input
                type="text"
                value={qrHotelMadinah}
                onChange={(e) => setQrHotelMadinah(e.target.value)}
                placeholder="Hotel Madinah"
                className="px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs"
              />
              <input
                type="text"
                value={qrGuideName}
                onChange={(e) => setQrGuideName(e.target.value)}
                placeholder="Nama Muthawwif"
                className="px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs"
              />
              <input
                type="text"
                value={qrGuidePhone}
                onChange={(e) => setQrGuidePhone(e.target.value)}
                placeholder="No. WA Muthawwif"
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(qrJoinUrl).catch(() => {});
                setQrCopied(true);
                setTimeout(() => setQrCopied(false), 1800);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold cursor-pointer"
            >
              {qrCopied ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{qrCopied ? "Link Disalin!" : "Salin Link Gabung (Untuk WA Grup)"}</span>
            </button>
          </div>

          <div className="md:col-span-5 flex justify-center">
            <QrCodeBox
              value={qrJoinUrl}
              size={200}
              label={`Scan untuk gabung ${qrGroup}`}
            />
          </div>
        </div>
      ) : null}

      {/* PANEL: BROADCAST PENGUMUMAN */}
      {activePanel === "announcements" ? (
        <div className="bg-white border border-[#e5e0d5] rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleCreateAnnouncement}
            className="lg:col-span-6 space-y-3"
          >
            <h3 className="font-bold text-base text-[#17231e] flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#c89b3c]" />
              Kirim Pengumuman / Jadwal Harian ke Jamaah
            </h3>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Judul (mis. Kumpul Ziarah Madinah / Bus No. 4)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={annTime}
                onChange={(e) => setAnnTime(e.target.value)}
                placeholder="Jam (mis. 07:00 WAS)"
                className="px-3.5 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs"
              />
              <select
                value={annPriority}
                onChange={(e) =>
                  setAnnPriority(e.target.value as "normal" | "penting")
                }
                className="px-3 py-2 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs font-semibold"
              >
                <option value="penting">Prioritas Penting</option>
                <option value="normal">Info Biasa</option>
              </select>
            </div>
            <textarea
              rows={3}
              required
              value={annMessage}
              onChange={(e) => setAnnMessage(e.target.value)}
              placeholder="Isi pengumuman untuk seluruh jamaah..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0b4f3a] text-white text-sm font-bold cursor-pointer"
            >
              Kirim ke Beranda Jamaah
            </button>
            {annStatus ? (
              <p className="text-xs font-semibold text-[#0b4f3a]">{annStatus}</p>
            ) : null}

            <div className="pt-3 border-t border-[#f0ece3] space-y-2">
              <p className="text-xs font-bold text-[#52635c]">
                Template Siaran Cepat WA Grup Rombongan (1-Klik Salin):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {WA_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(tpl.text).catch(() => {});
                      setWaTplCopied(tpl.id);
                      setTimeout(() => setWaTplCopied(null), 1800);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#f6ecd2] text-[#7a5811] text-xs font-bold cursor-pointer"
                  >
                    {waTplCopied === tpl.id ? "✓ Disalin!" : `Salin: ${tpl.label}`}
                  </button>
                ))}
              </div>
            </div>
          </form>

          <div className="lg:col-span-6 space-y-2.5">
            <h4 className="font-bold text-sm text-[#52635c]">
              Pengumuman Aktif ({announcements.length})
            </h4>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {announcements.map((a) => (
                <div
                  key={a.id}
                  className="p-3 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-xs text-[#17231e]">
                      {a.title}{" "}
                      {a.scheduleTime ? (
                        <span className="text-[#8a6518]">({a.scheduleTime})</span>
                      ) : null}
                    </p>
                    <p className="text-xs text-[#52635c] mt-0.5">{a.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteAnnouncement(a.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    aria-label="Hapus pengumuman"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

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
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => playSosAlarm()}
              className="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs cursor-pointer"
            >
              Bunyikan Alarm
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("sos");
                setSelectedId(sosPilgrims[0].id);
              }}
              className="px-4 py-2.5 rounded-xl bg-white text-red-700 font-bold text-sm cursor-pointer"
            >
              Fokus Peta ke SOS
            </button>
          </div>
        </div>
      ) : null}

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4">
          <p className="text-xs font-semibold text-[#52635c] flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#0b4f3a]" /> Total Jamaah
          </p>
          <p className="text-2xl font-extrabold text-[#17231e] mt-1">
            {pilgrims.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-red-200 p-4">
          <p className="text-xs font-semibold text-red-700 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" /> Sedang SOS
          </p>
          <p className="text-2xl font-extrabold text-red-600 mt-1">
            {sosPilgrims.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-amber-200 p-4">
          <p className="text-xs font-semibold text-amber-800 flex items-center gap-1.5">
            <BatteryLow className="w-4 h-4" /> Baterai &lt;20% / Offline &gt;30m
          </p>
          <p className="text-2xl font-extrabold text-amber-700 mt-1">
            {warnPilgrims.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4">
          <p className="text-xs font-semibold text-[#52635c]">Penyimpanan</p>
          <p className="text-sm font-bold text-[#0b4f3a] mt-1.5">
            {snapshot?.storageMode === "redis"
              ? "Cloud Redis (Persisten)"
              : "Mode Demo In-Memory"}
          </p>
        </div>
      </div>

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
            <span className="inline-flex items-center gap-1.5 text-orange-700">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> Kursi
              Roda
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
          unreadByPilgrimId={unreadByPilgrimId}
          onOpenChat={(id) => setActiveChatPilgrimId(id)}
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

          <div className="inline-flex flex-wrap rounded-xl bg-white border border-[#e5e0d5] p-1">
            {[
              { id: "all", label: `Semua (${pilgrims.length})` },
              { id: "sos", label: `SOS (${sosPilgrims.length})` },
              { id: "warn", label: `Peringatan (${warnPilgrims.length})` },
              {
                id: "chat",
                label: `Ada Chat / Unread (${chatPilgrims.length}${
                  totalUnreadChats > 0 ? ` • ${totalUnreadChats}` : ""
                })`,
              },
              {
                id: "normal",
                label: `Aman (${pilgrims.length - sosPilgrims.length})`,
              },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() =>
                  setStatusFilter(
                    f.id as "all" | "sos" | "warn" | "chat" | "normal"
                  )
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

        {pilgrims.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-[#17231e]">
              Belum ada data lokasi jamaah yang masuk.
            </p>
            <p className="text-xs text-[#52635c] max-w-md mx-auto">
              Bagikan QR Gabung Rombongan agar jamaah bisa mengirim lokasi GPS
              mereka, atau muat data simulasi untuk mencoba peta &amp; alarm SOS.
            </p>
            <button
              type="button"
              disabled={seedingDemo}
              onClick={() => void handleSeedDemo()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <Users className="w-4 h-4" />
              <span>{seedingDemo ? "Memuat Data Demo..." : "Muat Data Demo"}</span>
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPilgrims.map((p) => {
            const isSos = p.status === "sos";
            const lowBat = isLowBattery(p);
            const stale = isStaleSignal(p);
            const distFromMp = getDistanceFromMeeting(p);
            const outOfZone = isOutsideGeofence(p);
            const isSelected = selectedId === p.id;
            const hasCoords = p.lat !== null && p.lng !== null;
            const mapsUrl = hasCoords
              ? `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`
              : null;
            const waPhone = (p.phone || "").replace(/[^0-9]/g, "");
            const thread = chatThreads[p.id];
            const unreadCount = thread?.unreadByMuthawwif ?? 0;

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
                      {unreadCount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-red-600 text-white">
                          <MessageCircle className="w-3 h-3" /> {unreadCount} pesan baru
                        </span>
                      ) : null}
                      {p.locationSource && p.locationSource !== "gps" ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                          <AlertTriangle className="w-3 h-3" />{" "}
                          {p.locationSource === "manual"
                            ? "GPS Nonaktif / Lokasi Manual"
                            : "Lokasi Perkiraan IP"}
                        </span>
                      ) : null}
                      {lowBat ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          <BatteryLow className="w-3 h-3" /> Baterai Kritis
                        </span>
                      ) : null}
                      {stale ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-800">
                          <WifiOff className="w-3 h-3" /> Sinyal &gt;30m
                        </span>
                      ) : null}
                      {outOfZone && distFromMp !== null ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800">
                          <Radar className="w-3 h-3" /> Keluar Zona (
                          {formatDistance(distFromMp)})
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
                        : p.status === "assistance"
                          ? "bg-orange-500 text-white"
                          : p.status === "found"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {isSos
                      ? "SOS TERSESAT"
                      : p.status === "assistance"
                        ? "KURSI RODA / LELAH"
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
                    <p
                      className={`inline-flex items-center gap-1 ${
                        lowBat ? "text-red-700 font-bold" : "text-[#52635c]"
                      }`}
                    >
                      <Battery className="w-3.5 h-3.5" />
                      Baterai HP: <strong>{p.batteryLevel}%</strong>
                    </p>
                  ) : null}
                  {p.note ? (
                    <p className="bg-white/80 border border-[#e5e0d5] rounded-lg p-2.5 italic text-[#17231e]">
                      &ldquo;{p.note}&rdquo;
                    </p>
                  ) : null}
                  {thread ? (
                    <p className="bg-emerald-50/70 border border-emerald-200 rounded-lg px-2.5 py-1.5 text-[11px] text-[#0b4f3a] truncate">
                      <strong>
                        {thread.lastSenderRole === "muthawwif"
                          ? "Chat Anda:"
                          : "Chat Jamaah:"}
                      </strong>{" "}
                      {thread.lastMessageText}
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

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveChatPilgrimId(p.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      unreadCount > 0
                        ? "bg-red-600 hover:bg-red-700 text-white"
                        : "bg-[#c89b3c] hover:bg-[#b88d32] text-[#17231e]"
                    }`}
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>
                      Chat Jamaah{unreadCount > 0 ? ` (${unreadCount})` : ""}
                    </span>
                  </button>

                  {hasCoords && mapsUrl ? (
                    <>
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
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800">
                      Tanpa Koordinat GPS
                    </span>
                  )}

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
        )}
      </div>

      {/* Two-Way Muthawwif Chat Modal */}
      {activeChatPilgrim ? (
        <MuthawwifChatModal
          pilgrim={activeChatPilgrim}
          meetingPoint={snapshot?.meetingPoint ?? null}
          onClose={() => setActiveChatPilgrimId(null)}
          onActivity={() => void fetchSnapshot()}
        />
      ) : null}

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
