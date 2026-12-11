"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  BatteryCharging,
  Bell,
  Building2,
  Camera,
  CheckSquare,
  CreditCard,
  DoorOpen,
  Droplets,
  ExternalLink,
  Flashlight,
  LocateFixed,
  Maximize2,
  MessageCircle,
  PhoneCall,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  ThermometerSun,
  Trash2,
  Users,
  VolumeX,
  Wallet,
  Wind,
  Wrench,
  X,
} from "lucide-react";
import QrCodeBox from "@/components/QrCodeBox";
import { PACKING_CHECKLIST } from "@/data/manasik";
import { PRESET_CITIES } from "@/lib/prayer";
import { useAutoLocation } from "@/lib/useAutoLocation";
import HubSubNav from "@/components/HubSubNav";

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

interface SavedSpot {
  id: string;
  kind:
    | "Pintu Masjid"
    | "Rak Sandal"
    | "Parkir Bus"
    | "Kamar / Hotel"
    | "Koper Rombongan";
  label: string;
  note: string;
  lat: number | null;
  lng: number | null;
  photoDataUrl: string | null;
  savedAt: string;
}

interface GroupContact {
  id: string;
  role:
    | "Teman Sekamar"
    | "Ketua Regu"
    | "Dokter Kloter"
    | "Resepsionis Hotel"
    | "Keluarga";
  name: string;
  phone: string;
  note?: string;
}

interface WeatherData {
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  advisory: { level: "safe" | "caution" | "extreme"; label: string; tip: string };
}

interface HotelRoomGuide {
  hotelName: string;
  tower: string;
  lobbyFloor: string;
  elevatorBank: string;
  roomNumber: string;
  wifiPassword: string;
  mealTimes: string;
}

const DEFAULT_HOTEL_ROOM: HotelRoomGuide = {
  hotelName: "",
  tower: "",
  lobbyFloor: "Lantai P / M / G",
  elevatorBank: "",
  roomNumber: "",
  wifiPassword: "",
  mealTimes: "Pagi 06:30 • Siang 12:30 • Malam 19:30",
};

const CURRENCY_PRESETS = [
  { code: "SAR", label: "Riyal Saudi (SAR / ر.س)", defaultRate: 4300, presets: [5, 10, 20, 50, 100, 200, 500] },
  { code: "TRY", label: "Lira Turki (TRY / ₺)", defaultRate: 480, presets: [50, 100, 250, 500, 1000, 2000] },
  { code: "EGP", label: "Pound Mesir (EGP / ج.م)", defaultRate: 330, presets: [50, 100, 250, 500, 1000, 2000] },
  { code: "AED", label: "Dirham Dubai (AED / د.إ)", defaultRate: 4400, presets: [10, 20, 50, 100, 200, 500] },
  { code: "JOD", label: "Dinar Yordania (JOD / د.أ)", defaultRate: 22800, presets: [1, 5, 10, 20, 50, 100] },
] as const;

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

async function compressPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 560 / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas error"));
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

function ToolsContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const [tab, setTab] = useState<
    "pintu" | "cuaca" | "idcard" | "suar" | "kurs" | "checklist"
  >(
    initialTab === "pintu" ||
      initialTab === "cuaca" ||
      initialTab === "idcard" ||
      initialTab === "suar" ||
      initialTab === "kurs" ||
      initialTab === "checklist"
      ? initialTab
      : "idcard"
  );

  // Lightstick / Suar Layar HP, Ultra Battery Saver & Mosque 3-Second Entry Checklist
  const [beaconText, setBeaconText] = useState("KLOTER-12 • SAYA DI SINI");
  const [beaconColor, setBeaconColor] = useState<
    "emerald" | "amber" | "red" | "white"
  >("emerald");
  const [beaconBlink, setBeaconBlink] = useState<boolean>(true);
  const [beaconActive, setBeaconActive] = useState<boolean>(false);
  const [batterySaverActive, setBatterySaverActive] = useState<boolean>(false);
  const [clockText, setClockText] = useState("--:--");
  const [mosqueChecks, setMosqueChecks] = useState<string[]>([]);

  // Ingat Pintu / Bus / Koper & Rute Kamar Hotel state
  const [spots, setSpots] = useState<SavedSpot[]>([]);
  const [spotKind, setSpotKind] = useState<SavedSpot["kind"]>("Pintu Masjid");
  const [spotLabel, setSpotLabel] = useState("");
  const [spotNote, setSpotNote] = useState("");
  const [spotPhoto, setSpotPhoto] = useState<string | null>(null);
  const [spotCoords, setSpotCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [spotMsg, setSpotMsg] = useState("");
  const [hotelRoom, setHotelRoom] =
    useState<HotelRoomGuide>(DEFAULT_HOTEL_ROOM);

  // Weather & Hydration state
  const { location: autoLoc } = useAutoLocation();
  const [weatherTarget, setWeatherTarget] = useState<
    "auto" | "makkah" | "madinah"
  >("auto");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [waterCups, setWaterCups] = useState<number>(0);
  const [waterReminderMins, setWaterReminderMins] = useState<number>(0);
  const [waterBanner, setWaterBanner] = useState<string>("");

  // ID Card & Offline Group Contacts state
  const [idCard, setIdCard] = useState<IdCardData>(DEFAULT_ID_CARD);
  const [showCardFullscreen, setShowCardFullscreen] = useState(false);
  const [groupContacts, setGroupContacts] = useState<GroupContact[]>([]);
  const [contactRole, setContactRole] =
    useState<GroupContact["role"]>("Teman Sekamar");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactNote, setContactNote] = useState("");

  // Multi-Currency converter state (auto-fetched live rates for SAR + Umroh Plus)
  const [currencyCode, setCurrencyCode] = useState<
    "SAR" | "TRY" | "EGP" | "AED" | "JOD"
  >("SAR");
  const [liveRates, setLiveRates] = useState<Record<string, number>>({
    SAR: 4300,
    TRY: 480,
    EGP: 330,
    AED: 4400,
    JOD: 22800,
  });
  const [rateSource, setRateSource] = useState<string>("Memuat kurs live...");
  const [rateUpdatedAt, setRateUpdatedAt] = useState<string>("");
  const [rateLoading, setRateLoading] = useState<boolean>(false);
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
      const savedSpots = localStorage.getItem("manasik_saved_spots_v1");
      if (savedSpots) setSpots(JSON.parse(savedSpots));
      const savedHotelRoom = localStorage.getItem("manasik_hotel_room_v1");
      if (savedHotelRoom)
        setHotelRoom({ ...DEFAULT_HOTEL_ROOM, ...JSON.parse(savedHotelRoom) });
      const savedContacts = localStorage.getItem("manasik_group_contacts_v1");
      if (savedContacts) setGroupContacts(JSON.parse(savedContacts));
      const savedWater = localStorage.getItem("manasik_water_today");
      if (savedWater) {
        const parsed = JSON.parse(savedWater) as { date: string; cups: number };
        if (parsed.date === new Date().toDateString()) setWaterCups(parsed.cups);
      }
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

  // Sync tab when navigating via ?tab=... and strip legacy ?battery=1 param so refresh never auto-triggers modal
  useEffect(() => {
    const t = searchParams.get("tab");
    if (
      t === "pintu" ||
      t === "cuaca" ||
      t === "idcard" ||
      t === "suar" ||
      t === "kurs" ||
      t === "checklist"
    ) {
      setTab(t);
    }
    if (searchParams.get("battery")) {
      const cleanUrl = t ? `/tools?tab=${encodeURIComponent(t)}` : "/tools";
      window.history.replaceState({}, "", cleanUrl);
    }
  }, [searchParams]);

  const fetchLiveRates = async (activeCode = currencyCode) => {
    setRateLoading(true);
    try {
      const res = await fetch("/api/rates", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        rates?: Record<string, number>;
        source?: string;
        updatedAt?: string;
      };
      if (data.rates) {
        setLiveRates(data.rates);
        if (data.source) setRateSource(data.source);
        if (data.updatedAt) setRateUpdatedAt(data.updatedAt);
        const nextRate = data.rates[activeCode];
        if (typeof nextRate === "number" && nextRate > 0) {
          setRate(nextRate);
          const num = parseFloat(sarAmount) || 50;
          setIdrAmount(String(Math.round(num * nextRate)));
        }
        if (typeof data.rates.SAR === "number" && data.rates.SAR > 0) {
          try {
            localStorage.setItem("manasik_sar_rate", String(data.rates.SAR));
          } catch {}
        }
      }
    } catch {
      setRateSource("Estimasi Offline");
    } finally {
      setRateLoading(false);
    }
  };

  useEffect(() => {
    void fetchLiveRates("SAR");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clock tick for Ultra Battery Saver view
  useEffect(() => {
    const updateClock = () => {
      setClockText(
        new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  const updateHotelRoom = <K extends keyof HotelRoomGuide>(
    key: K,
    val: HotelRoomGuide[K]
  ) => {
    setHotelRoom((prev) => {
      const next = { ...prev, [key]: val };
      try {
        localStorage.setItem("manasik_hotel_room_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const selectCurrency = (code: "SAR" | "TRY" | "EGP" | "AED" | "JOD") => {
    setCurrencyCode(code);
    const found =
      CURRENCY_PRESETS.find((c) => c.code === code) ?? CURRENCY_PRESETS[0];
    const nextRate = liveRates[code] || found.defaultRate;
    setRate(nextRate);
    const num = parseFloat(sarAmount) || 50;
    setIdrAmount(String(Math.round(num * nextRate)));
  };

  const printLanyardIdCard = () => {
    const esc = (s: string) =>
      s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    const win = window.open("", "_blank", "width=640,height=840");
    if (!win) {
      window.print();
      return;
    }
    const qrImgSrc =
      document.querySelector("#idcard-qr-source img")?.getAttribute("src") ||
      "";
    const qrHtml = qrImgSrc
      ? `<img src="${qrImgSrc}" alt="QR Muthawwif" style="width:130px;height:130px;border-radius:8px;" />`
      : `<div style="font-size:11px;color:#555;">(QR belum dimuat — tutup &amp; coba lagi)</div>`;
    win.document.write(`<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8" /><title>Kartu ID Kalung Jamaah — ${esc(idCard.fullName || "Jamaah")}</title>
<style>
  body { font-family: system-ui, sans-serif; padding: 24px; background: #fff; color: #111; }
  .card { width: 340px; border: 3px solid #0b4f3a; border-radius: 18px; overflow: hidden; margin: 0 auto; }
  .hdr { background: #0b4f3a; color: #fff; padding: 14px 16px; text-align: center; }
  .hdr small { color: #e5c774; font-weight: 700; letter-spacing: 0.08em; display: block; }
  .hdr h1 { margin: 4px 0 0; font-size: 20px; }
  .body { padding: 14px 16px; font-size: 13px; line-height: 1.45; }
  .ar { direction: rtl; text-align: center; font-size: 16px; font-weight: 700; background: #f6ecd2; padding: 8px; border-radius: 10px; margin-bottom: 10px; color: #0b4f3a; }
  .row { margin-bottom: 6px; }
  .qr { text-align: center; margin-top: 10px; }
  .cut { text-align: center; font-size: 11px; color: #666; margin-top: 14px; }
  @media print { .noprint { display: none; } }
</style></head><body>
  <div class="card">
    <div class="hdr">
      <small>KARTU DARURAT JAMAAH INDONESIA</small>
      <h1>${esc(idCard.fullName || "Nama Jamaah")}</h1>
      <div>${esc(idCard.kloter || "-")} ${idCard.passportNo ? "• Paspor: " + esc(idCard.passportNo) : ""}</div>
    </div>
    <div class="body">
      <div class="ar">أَنَا حَاجّ / مُعْتَمِر مِنْ إِنْدُونِيسْيَا. يُرْجَى مُسَاعَدَتِي لِلِاتِّصَالِ بِمُطَوِّفِي</div>
      <div class="row"><strong>Hotel Makkah (فندق مكة):</strong> ${esc(idCard.hotelMakkah || "-")}</div>
      <div class="row"><strong>Hotel Madinah (فندق المدينة):</strong> ${esc(idCard.hotelMadinah || "-")}</div>
      <div class="row"><strong>Muthawwif (المطوّف):</strong> ${esc(idCard.guideName || "-")} (${esc(idCard.guidePhone || "-")})</div>
      <div class="row"><strong>Catatan Medis:</strong> ${esc(idCard.medicalNote || "-")}</div>
      <div class="qr">${qrHtml}<div style="font-size:10px;color:#555;margin-top:4px;">Scan QR untuk hubungi Muthawwif via WhatsApp</div></div>
    </div>
  </div>
  <div class="cut">Gunting mengikuti garis batas &amp; laminating untuk kalung jamaah lansia</div>
  <div class="noprint" style="text-align:center;margin-top:16px;"><button onclick="window.print()" style="padding:10px 20px;background:#0b4f3a;color:#fff;border:none;border-radius:10px;font-weight:bold;cursor:pointer;">Cetak / Simpan PDF</button></div>
</body></html>`);
    win.document.close();
  };

  // Load weather for chosen target
  const activeWeatherCoords =
    weatherTarget === "makkah"
      ? { lat: PRESET_CITIES[0].lat, lng: PRESET_CITIES[0].lng, name: "Makkah" }
      : weatherTarget === "madinah"
        ? {
            lat: PRESET_CITIES[1].lat,
            lng: PRESET_CITIES[1].lng,
            name: "Madinah",
          }
        : { lat: autoLoc.lat, lng: autoLoc.lng, name: autoLoc.name };

  useEffect(() => {
    let active = true;
    fetch(
      `/api/weather?lat=${activeWeatherCoords.lat}&lng=${activeWeatherCoords.lng}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) setWeather(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [activeWeatherCoords.lat, activeWeatherCoords.lng]);

  // Hydration reminder interval
  useEffect(() => {
    if (waterReminderMins <= 0) return;
    const id = setInterval(() => {
      const msg =
        "Waktunya minum air Zamzam / air putih (±250ml) agar tubuh tetap segar & terhindar dari dehidrasi!";
      setWaterBanner(msg);
      if (
        typeof Notification !== "undefined" &&
        Notification.permission === "granted"
      ) {
        new Notification("Pengingat Minum Air — Manasik Kit", {
          body: msg,
          icon: "/icon.svg",
        });
      }
    }, waterReminderMins * 60 * 1000);
    return () => clearInterval(id);
  }, [waterReminderMins]);

  const updateWaterCups = (nextCups: number) => {
    const safe = Math.max(0, Math.min(20, nextCups));
    setWaterCups(safe);
    try {
      localStorage.setItem(
        "manasik_water_today",
        JSON.stringify({ date: new Date().toDateString(), cups: safe })
      );
    } catch {
      // ignore
    }
  };

  const captureSpotGps = () => {
    if (!navigator.geolocation) {
      setSpotMsg("Browser tidak mendukung GPS.");
      return;
    }
    setSpotMsg("Mengambil titik GPS pintu/parkir...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setSpotCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSpotMsg(
          `Titik GPS terekam (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}).`
        );
      },
      () => setSpotMsg("GPS tidak diizinkan; Anda tetap bisa simpan nomor & foto."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const saveSpot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spotLabel.trim()) return;
    const item: SavedSpot = {
      id: `spot-${Date.now()}`,
      kind: spotKind,
      label: spotLabel.trim(),
      note: spotNote.trim(),
      lat: spotCoords?.lat ?? null,
      lng: spotCoords?.lng ?? null,
      photoDataUrl: spotPhoto,
      savedAt: new Date().toLocaleString("id-ID"),
    };
    const next = [item, ...spots].slice(0, 12);
    setSpots(next);
    setSpotLabel("");
    setSpotNote("");
    setSpotPhoto(null);
    setSpotCoords(null);
    setSpotMsg("Penanda lokasi berhasil disimpan di HP Anda!");
    try {
      localStorage.setItem("manasik_saved_spots_v1", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const deleteSpot = (id: string) => {
    const next = spots.filter((s) => s.id !== id);
    setSpots(next);
    try {
      localStorage.setItem("manasik_saved_spots_v1", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const saveGroupContacts = (next: GroupContact[]) => {
    setGroupContacts(next);
    try {
      localStorage.setItem("manasik_group_contacts_v1", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const addGroupContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) return;
    const item: GroupContact = {
      id: `ct-${Date.now()}`,
      role: contactRole,
      name: contactName.trim(),
      phone: contactPhone.trim(),
      note: contactNote.trim() || undefined,
    };
    saveGroupContacts([item, ...groupContacts]);
    setContactName("");
    setContactPhone("");
    setContactNote("");
  };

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

  const targetCups = weather && weather.temp >= 38 ? 12 : 8;
  const guideWaDigits = idCard.guidePhone.replace(/[^0-9]/g, "");
  const idCardQrValue = guideWaDigits
    ? `https://wa.me/${guideWaDigits}?text=${encodeURIComponent(
        `Assalamu'alaikum, saya menemukan jamaah Indonesia: ${
          idCard.fullName || "Jamaah"
        } (${idCard.kloter}). Hotel Makkah: ${idCard.hotelMakkah}.`
      )}`
    : `JAMAAH INDONESIA: ${idCard.fullName || "-"} | ${idCard.kloter} | Hotel: ${
        idCard.hotelMakkah
      } | Guide: ${idCard.guideName} (${idCard.guidePhone})`;

  return (
    <div className="space-y-5">
      <HubSubNav group="alat" />
      <div>
        <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
          <Wrench className="w-6 h-6 text-[#0b4f3a]" />
          Alat Bantu Lengkap Jamaah
        </h1>
        <p className="text-sm text-[#52635c]">
          Ingat Pintu &amp; Bus, Cuaca &amp; Pengingat Minum, Kartu ID + QR
          Darurat, Konverter Riyal, dan Checklist Bawaan.
        </p>
      </div>

      {/* 6 Scrollable Responsive Tool Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar bg-white p-1.5 rounded-2xl border border-[#e5e0d5]">
        {[
          { id: "pintu", label: "Pintu, Koper & Kamar", icon: DoorOpen },
          { id: "suar", label: "Suar & Hemat Baterai", icon: Flashlight },
          { id: "cuaca", label: "Cuaca & Minum", icon: ThermometerSun },
          { id: "idcard", label: "ID, Cetak & Kontak", icon: CreditCard },
          { id: "kurs", label: "Kurs Multi-Negara", icon: Wallet },
          { id: "checklist", label: "Checklist", icon: CheckSquare },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setTab(
                  item.id as
                    | "pintu"
                    | "cuaca"
                    | "idcard"
                    | "suar"
                    | "kurs"
                    | "checklist"
                )
              }
              className={`py-2.5 px-3 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 cursor-pointer ${
                tab === item.id
                  ? "bg-[#0b4f3a] text-white"
                  : "text-[#52635c] hover:bg-[#faf8f3]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: INGAT PINTU, RAK SANDAL, KOPER & RUTE KAMAR HOTEL */}
      {tab === "pintu" ? (
        <div className="space-y-5">
          {/* PERINGATAN DITARUH DI AWAL */}
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-xs sm:text-sm text-amber-950 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>⚠️ Tips Anti Tersesat:</strong> Catat &amp; foto nomor
              pintu masjid <strong>SEBELUM</strong> masuk ke dalam, dan catat
              Tower/Lift kamar hotel segera setelah check-in agar tidak bingung
              di hotel bertower besar (seperti Zamzam Tower).
            </span>
          </div>

          {/* Kartu Rute ke Kamar Hotel Saya */}
          <section className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#c89b3c]" />
                Kartu Rute ke Kamar Hotel Saya (Tower, Lift &amp; Wi-Fi)
              </h2>
              <span className="text-[11px] font-bold text-[#0b4f3a]">
                Tersimpan Otomatis
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              <input
                type="text"
                value={hotelRoom.hotelName}
                onChange={(e) => updateHotelRoom("hotelName", e.target.value)}
                placeholder="Nama Hotel (mis. Pullman Zamzam)"
                className="px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3]"
              />
              <input
                type="text"
                value={hotelRoom.tower}
                onChange={(e) => updateHotelRoom("tower", e.target.value)}
                placeholder="Tower / Gedung (mis. Tower B / Al-Safa)"
                className="px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3]"
              />
              <input
                type="text"
                value={hotelRoom.elevatorBank}
                onChange={(e) => updateHotelRoom("elevatorBank", e.target.value)}
                placeholder="Jalur Lift (mis. Lift P11 → Lantai 16-30)"
                className="px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3]"
              />
              <input
                type="text"
                value={hotelRoom.roomNumber}
                onChange={(e) => updateHotelRoom("roomNumber", e.target.value)}
                placeholder="Nomor Kamar & Lantai (mis. Lantai 18 • Kamar 1812)"
                className="px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] font-bold"
              />
              <input
                type="text"
                value={hotelRoom.wifiPassword}
                onChange={(e) => updateHotelRoom("wifiPassword", e.target.value)}
                placeholder="Wi-Fi Hotel / Password"
                className="px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3]"
              />
              <input
                type="text"
                value={hotelRoom.mealTimes}
                onChange={(e) => updateHotelRoom("mealTimes", e.target.value)}
                placeholder="Jam Makan Restoran Hotel"
                className="px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3]"
              />
            </div>
          </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={saveSpot}
            className="lg:col-span-5 bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-4"
          >
            <div>
              <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <DoorOpen className="w-5 h-5 text-[#0b4f3a]" />
                Catat Pintu, Bus &amp; Foto Koper Rombongan
              </h2>
              <p className="text-xs text-[#52635c] mt-0.5">
                Simpan nomor pintu masjid, parkir bus, atau foto ciri &amp; pita
                koper agar tidak tertukar di bandara/hotel.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(
                [
                  "Pintu Masjid",
                  "Rak Sandal",
                  "Parkir Bus",
                  "Kamar / Hotel",
                  "Koper Rombongan",
                ] as SavedSpot["kind"][]
              ).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSpotKind(k)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    spotKind === k
                      ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                      : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5]"
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            <input
              type="text"
              required
              value={spotLabel}
              onChange={(e) => setSpotLabel(e.target.value)}
              placeholder={
                spotKind === "Koper Rombongan"
                  ? "Contoh: Koper Biru Pita Merah / Tag Bagasi #14"
                  : "Contoh: Pintu King Fahd 79 / Bus No. 04 / Rak Sandal 12B"
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
            />

            <input
              type="text"
              value={spotNote}
              onChange={(e) => setSpotNote(e.target.value)}
              placeholder={
                spotKind === "Koper Rombongan"
                  ? "Ciri tambahan (mis. stiker bendera RI, gembok kuning, 24 inch)"
                  : "Patokan tambahan (mis. dekat menara jam / tiang hijau)"
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={captureSpotGps}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[#0b4f3a] text-xs font-bold cursor-pointer"
              >
                <LocateFixed className="w-4 h-4" />
                {spotCoords ? "GPS Terekam ✓" : "Rekam GPS"}
              </button>

              <label className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#f6ecd2] text-[#7a5811] text-xs font-bold cursor-pointer">
                <Camera className="w-4 h-4" />
                <span>
                  {spotPhoto
                    ? "Foto Siap ✓"
                    : spotKind === "Koper Rombongan"
                      ? "Foto Koper/Tag"
                      : "Foto Papan"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      try {
                        setSpotPhoto(await compressPhoto(f));
                      } catch {}
                    }
                  }}
                />
              </label>
            </div>

            {spotPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={spotPhoto}
                alt="Preview papan pintu"
                className="w-full h-36 object-cover rounded-xl border border-[#e5e0d5]"
              />
            ) : null}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-bold text-sm cursor-pointer"
            >
              Simpan Penanda Sekarang
            </button>

            {spotMsg ? (
              <p className="text-xs font-semibold text-[#0b4f3a]">{spotMsg}</p>
            ) : null}
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="font-bold text-base text-[#17231e]">
              Penanda Tersimpan di HP Anda ({spots.length})
            </h3>
            {spots.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#e5e0d5] p-8 text-center text-sm text-[#52635c]">
                Belum ada pintu, rak sandal, atau parkir bus yang disimpan.
                Simpan dari formulir di samping sebelum masuk masjid!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {spots.map((s) => (
                  <div
                    key={s.id}
                    className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0b4f3a] border border-emerald-200">
                          {s.kind}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteSpot(s.id)}
                          className="p-1 text-[#52635c] hover:text-red-600 cursor-pointer"
                          aria-label="Hapus penanda"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <h4 className="font-bold text-base text-[#17231e]">
                        {s.label}
                      </h4>
                      {s.note ? (
                        <p className="text-xs text-[#52635c]">{s.note}</p>
                      ) : null}
                      <p className="text-[11px] text-[#8a6518]">
                        Disimpan: {s.savedAt}
                      </p>
                      {s.photoDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={s.photoDataUrl}
                          alt={s.label}
                          className="w-full h-36 object-cover rounded-xl border border-[#e5e0d5] mt-1"
                        />
                      ) : null}
                    </div>

                    {s.lat !== null && s.lng !== null ? (
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#0b4f3a] text-white text-xs font-bold"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Arahkan Kembali ke Titik Ini
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        </div>
      ) : null}

      {/* TAB: SUAR LAYAR HP (LIGHTSTICK MALAM), HEMAT BATERAI AMOLED & CEKLIS MASUK MASJID */}
      {tab === "suar" ? (
        <div className="space-y-5">
          {/* Mode Hemat Baterai Darurat (AMOLED) */}
          <div className="bg-[#08130f] text-white rounded-3xl border border-[#d4af57]/40 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-bold text-base text-[#e5c774] flex items-center gap-2">
                <BatteryCharging className="w-5 h-5" />
                Mode Hemat Baterai Darurat (Layar Hitam AMOLED)
              </h2>
              <p className="text-xs text-emerald-100/85">
                Saat baterai HP tinggal &lt;15%, aktifkan tampilan hitam pekat
                minimalis yang hanya memuat Jam, Tombol SOS, Info Hotel, dan
                Pintu Tersimpan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBatterySaverActive(true)}
              className="shrink-0 px-5 py-3 rounded-2xl bg-[#e5c774] text-[#08130f] font-extrabold text-xs sm:text-sm cursor-pointer"
            >
              Aktifkan Mode Hemat Baterai
            </button>
          </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-4">
            <div>
              <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <Flashlight className="w-5 h-5 text-[#c89b3c]" />
                Suar Layar HP (Lightstick Penanda Rombongan)
              </h2>
              <p className="text-xs text-[#52635c] mt-0.5">
                Nyalakan layar penuh berwarna terang &amp; berkedip saat malam
                hari di Muzdalifah, Mina, atau pelataran Masjidil Haram agar
                rombongan mudah menemukan Anda dari jauh!
              </p>
            </div>

            <input
              type="text"
              value={beaconText}
              onChange={(e) => setBeaconText(e.target.value)}
              placeholder="Teks besar di layar (mis. KLOTER-12 • SAYA DI SINI)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm font-bold"
            />

            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  ["emerald", "Hijau", "bg-emerald-500 text-white"],
                  ["amber", "Kuning", "bg-amber-400 text-black"],
                  ["red", "Merah SOS", "bg-red-600 text-white"],
                  ["white", "Putih Terang", "bg-gray-100 text-black"],
                ] as const
              ).map(([c, lbl, cls]) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBeaconColor(c)}
                  className={`py-2.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer ${cls} ${
                    beaconColor === c ? "border-[#0b4f3a] scale-105" : "border-transparent opacity-80"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#17231e] cursor-pointer">
              <input
                type="checkbox"
                checked={beaconBlink}
                onChange={(e) => setBeaconBlink(e.target.checked)}
                className="w-4 h-4 accent-[#0b4f3a]"
              />
              <span>Mode Berkedip (Lebih Mudah Terlihat di Keramaian)</span>
            </label>

            <button
              type="button"
              onClick={() => setBeaconActive(true)}
              className="w-full py-3.5 rounded-2xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Flashlight className="w-5 h-5" />
              NYALAKAN SUAR LAYAR PENUH
            </button>
          </div>

          <div className="lg:col-span-6 bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                  <VolumeX className="w-5 h-5 text-[#0b4f3a]" />
                  Ceklis 3 Detik Sebelum Masuk Masjid
                </h2>
                <p className="text-xs text-[#52635c]">
                  Pastikan 5 hal penting ini sebelum melangkah masuk Masjidil
                  Haram / Masjid Nabawi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMosqueChecks([])}
                className="text-xs font-bold text-[#0b4f3a] underline cursor-pointer"
              >
                Reset
              </button>
            </div>

            <div className="space-y-2">
              {[
                { id: "m-silent", label: "HP sudah mode SENYAP (Silent / Jangan Ganggu) agar tidak berdering saat sholat" },
                { id: "m-sandal", label: "Sandal dimasukkan ke kantong serut & dibawa masuk" },
                { id: "m-gate", label: "Nomor pintu masuk sudah dicatat / difoto di tab 'Ingat Pintu/Bus'" },
                { id: "m-wudhu", label: "Sudah berwudhu & membawa botol minum air Zamzam" },
                { id: "m-id", label: "Kartu ID / gelang identitas rombongan terpasang & baterai HP cukup" },
              ].map((item) => {
                const checked = mosqueChecks.includes(item.id);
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
                      onChange={() =>
                        setMosqueChecks((prev) =>
                          prev.includes(item.id)
                            ? prev.filter((x) => x !== item.id)
                            : [...prev, item.id]
                        )
                      }
                      className="w-5 h-5 mt-0.5 accent-[#0b4f3a] shrink-0"
                    />
                    <span
                      className={`text-xs sm:text-sm font-medium ${
                        checked ? "line-through text-[#52635c]" : "text-[#17231e]"
                      }`}
                    >
                      {item.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
        </div>
      ) : null}

      {/* TAB 2: CUACA PANAS & PENGINGAT MINUM AIR */}
      {tab === "cuaca" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <ThermometerSun className="w-5 h-5 text-[#c89b3c]" />
                Cuaca Live &amp; Waspada Heatstroke
              </h2>
              <div className="inline-flex rounded-xl bg-[#faf8f3] border border-[#e5e0d5] p-0.5">
                {[
                  { id: "auto", label: "Lokasi Saya" },
                  { id: "makkah", label: "Makkah" },
                  { id: "madinah", label: "Madinah" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setWeatherTarget(opt.id as "auto" | "makkah" | "madinah")
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      weatherTarget === opt.id
                        ? "bg-[#0b4f3a] text-white"
                        : "text-[#52635c]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {weather ? (
              <>
                <div className="flex items-center justify-between bg-[#faf8f3] rounded-2xl p-5 border border-[#f0ece3]">
                  <div>
                    <p className="text-xs font-bold text-[#8a6518]">
                      {activeWeatherCoords.name}
                    </p>
                    <p className="text-4xl font-extrabold text-[#17231e] mt-1">
                      {weather.temp}°C
                    </p>
                    <p className="text-xs text-[#52635c] mt-0.5">
                      {weather.condition} • Terasa {weather.feelsLike}°C
                    </p>
                  </div>
                  <div className="text-xs text-[#52635c] space-y-2 text-right">
                    <p className="flex items-center justify-end gap-1.5">
                      <Droplets className="w-4 h-4 text-sky-600" />
                      Kelembapan <strong>{weather.humidity}%</strong>
                    </p>
                    <p className="flex items-center justify-end gap-1.5">
                      <Wind className="w-4 h-4 text-emerald-700" />
                      Angin <strong>{weather.windSpeed} km/j</strong>
                    </p>
                  </div>
                </div>

                <div
                  className={`rounded-2xl p-4 border text-sm ${
                    weather.advisory.level === "extreme"
                      ? "bg-red-50 border-red-300 text-red-950"
                      : weather.advisory.level === "caution"
                        ? "bg-amber-50 border-amber-300 text-amber-950"
                        : "bg-emerald-50 border-emerald-200 text-emerald-950"
                  }`}
                >
                  <p className="font-bold">{weather.advisory.label}</p>
                  <p className="text-xs mt-1 leading-relaxed">
                    {weather.advisory.tip}
                  </p>
                </div>
              </>
            ) : (
              <p className="text-sm text-[#52635c]">Memuat cuaca live...</p>
            )}
          </div>

          {/* Hydration Tracker & Reminder */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-sky-600" />
                  Pelacak &amp; Pengingat Minum Air
                </h2>
                <p className="text-xs text-[#52635c]">
                  Target harian: <strong>{targetCups} gelas</strong> (
                  {targetCups * 250} ml) agar terhindar dari dehidrasi di Tanah
                  Suci.
                </p>
              </div>
              <button
                type="button"
                onClick={() => updateWaterCups(0)}
                className="p-2 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-[#52635c] cursor-pointer"
                aria-label="Reset gelas"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {waterBanner ? (
              <div className="bg-sky-50 border border-sky-300 text-sky-950 p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2">
                <span>{waterBanner}</span>
                <button
                  type="button"
                  onClick={() => setWaterBanner("")}
                  className="underline font-bold cursor-pointer"
                >
                  OK
                </button>
              </div>
            ) : null}

            <div className="space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-sky-700 font-mono">
                  {waterCups} / {targetCups} gelas
                </span>
                <span className="text-xs font-bold text-[#52635c]">
                  {waterCups * 250} ml
                </span>
              </div>
              <div className="w-full h-3.5 rounded-full bg-sky-100 overflow-hidden">
                <div
                  className="h-full bg-sky-600 transition-all"
                  style={{
                    width: `${Math.min(100, Math.round((waterCups / targetCups) * 100))}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => updateWaterCups(waterCups + 1)}
                className="flex-1 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer"
              >
                +1 Gelas Air / Zamzam (250ml)
              </button>
              <button
                type="button"
                onClick={() => updateWaterCups(waterCups - 1)}
                className="px-4 py-3 rounded-xl border border-[#e5e0d5] text-sm font-bold cursor-pointer"
              >
                -1
              </button>
            </div>

            <div className="pt-2 border-t border-[#f0ece3] flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#52635c] flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-[#0b4f3a]" />
                Pengingat Minum Berkala:
              </span>
              <select
                value={waterReminderMins}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setWaterReminderMins(val);
                  if (val > 0 && typeof Notification !== "undefined" && Notification.permission === "default") {
                    void Notification.requestPermission();
                  }
                }}
                className="px-3 py-1.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs font-bold"
              >
                <option value={0}>Nonaktif</option>
                <option value={30}>Setiap 30 menit (Panas Ekstrem)</option>
                <option value={60}>Setiap 60 menit</option>
              </select>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 3: DIGITAL EMERGENCY ID CARD + QR CODE */}
      {tab === "idcard" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <div className="haramain-pattern rounded-3xl p-6 text-white border border-[#d4af57]/50 shadow-lg space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-white/15 pb-3">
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
                <div
                  id="idcard-qr-source"
                  className="bg-white p-1.5 rounded-xl shrink-0"
                >
                  <QrCodeBox value={idCardQrValue} size={78} />
                </div>
              </div>

              <div className="bg-white/10 rounded-2xl p-3.5 text-right space-y-1">
                <p className="font-arabic text-xl text-[#f6ecd2]">
                  أَنَا حَاجّ / مُعْتَمِر مِنْ إِنْدُونِيسْيَا. إِذَا كُنْتُ تَائِهًا، يُرْجَى مُسَاعَدَتِي لِلِاتِّصَالِ بِمُطَوِّفِي
                </p>
                <p className="text-[11px] text-emerald-100/90 text-left">
                  (Scan QR di kanan atas untuk langsung menghubungi Muthawwif via
                  WhatsApp jika jamaah tersesat.)
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="bg-white/10 rounded-xl p-3">
                  <span className="text-[#e5c774] font-bold block">
                    Hotel Makkah / فندق مكة
                  </span>
                  <span className="font-semibold">
                    {idCard.hotelMakkah || "-"}
                  </span>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowCardFullscreen(true)}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#e5c774] text-[#17231e] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                  Layar Penuh + QR
                </button>
                <button
                  type="button"
                  onClick={printLanyardIdCard}
                  className="w-full py-2.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Cetak / PDF Kalung Lansia
                </button>
              </div>
            </div>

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

          {/* Buku Kontak Darurat Rombongan Offline */}
          <div className="lg:col-span-12 bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-4">
            <div>
              <h3 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#0b4f3a]" />
                Buku Kontak Darurat Rombongan (Tersimpan Offline)
              </h3>
              <p className="text-xs text-[#52635c] mt-0.5">
                Simpan nomor teman sekamar, ketua regu, dokter kloter, atau
                resepsionis hotel agar langsung bisa ditelepon / WA 1 ketuk
                tanpa mencari di chat.
              </p>
            </div>

            <form
              onSubmit={addGroupContact}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5"
            >
              <select
                value={contactRole}
                onChange={(e) =>
                  setContactRole(e.target.value as GroupContact["role"])
                }
                className="px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs font-bold"
              >
                <option value="Teman Sekamar">Teman Sekamar</option>
                <option value="Ketua Regu">Ketua Regu / Karu</option>
                <option value="Dokter Kloter">Dokter / Medis Kloter</option>
                <option value="Resepsionis Hotel">Resepsionis Hotel</option>
                <option value="Keluarga">Keluarga</option>
              </select>
              <input
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Nama (mis. Bpk. Hendra)"
                className="px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs"
              />
              <input
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="No. HP / WA (+62 / +966)"
                className="px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs"
              />
              <input
                type="text"
                value={contactNote}
                onChange={(e) => setContactNote(e.target.value)}
                placeholder="Catatan (mis. Kamar 804)"
                className="px-3 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-xs"
              />
              <button
                type="submit"
                className="py-2.5 px-4 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Simpan Kontak
              </button>
            </form>

            {groupContacts.length === 0 ? (
              <p className="text-xs text-[#52635c] bg-[#faf8f3] rounded-xl border border-[#f0ece3] p-4 text-center">
                Belum ada kontak rombongan tersimpan. Tambahkan minimal nomor
                Teman Sekamar, Ketua Regu, dan Dokter Kloter.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {groupContacts.map((ct) => {
                  const waNum = ct.phone.replace(/[^0-9]/g, "");
                  return (
                    <div
                      key={ct.id}
                      className="rounded-xl border border-[#e5e0d5] bg-[#faf8f3] p-3.5 space-y-2.5 flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#0b4f3a] border border-emerald-200">
                            {ct.role}
                          </span>
                          <p className="font-bold text-sm text-[#17231e] mt-1">
                            {ct.name}
                          </p>
                          <p className="text-xs font-mono text-[#52635c]">
                            {ct.phone}
                          </p>
                          {ct.note ? (
                            <p className="text-[11px] text-[#8a6518]">
                              {ct.note}
                            </p>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            saveGroupContacts(
                              groupContacts.filter((x) => x.id !== ct.id)
                            )
                          }
                          aria-label="Hapus kontak"
                          className="p-1 text-[#52635c] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <a
                          href={`tel:${ct.phone}`}
                          className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-[#0b4f3a] text-white text-xs font-bold"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          Telepon
                        </a>
                        {waNum ? (
                          <a
                            href={`https://wa.me/${waNum}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            WhatsApp
                          </a>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* TAB 4: MULTI-CURRENCY CONVERTER (SAR & UMROH PLUS) */}
      {tab === "kurs" ? (
        <div className="max-w-2xl bg-white rounded-3xl border border-[#e5e0d5] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="font-bold text-lg text-[#17231e]">
                Konverter Mata Uang Otomatis ↔ Rupiah
              </h2>
              <p className="text-xs text-[#52635c]">
                Sumber: <strong className="text-[#0b4f3a]">{rateSource}</strong>
                {rateUpdatedAt ? " • Kurs diperbarui otomatis" : ""}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-bold px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[#0b4f3a]">
                1 {currencyCode} = Rp {rate.toLocaleString("id-ID")}
              </span>
              <button
                type="button"
                onClick={() => void fetchLiveRates(currencyCode)}
                disabled={rateLoading}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-xs font-bold text-[#0b4f3a] cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${rateLoading ? "animate-spin" : ""}`}
                />
                {rateLoading ? "Memuat..." : "Segarkan"}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] text-[#52635c] bg-[#faf8f3] px-3 py-2 rounded-xl border border-[#e5e0d5]">
            <span>
              Kurs terisi otomatis. Ingin simulasi harga money changer?
            </span>
            <input
              type="number"
              aria-label="Edit kurs manual opsional"
              value={rate}
              onChange={(e) => handleRateChange(e.target.value)}
              className="w-20 px-2 py-1 rounded-lg border border-[#e5e0d5] bg-white font-mono font-bold text-right text-[#17231e]"
            />
          </div>

          {/* Currency selector pills */}
          <div className="flex flex-wrap gap-1.5">
            {CURRENCY_PRESETS.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => selectCurrency(c.code)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  currencyCode === c.code
                    ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                    : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5]"
                }`}
              >
                {c.code}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#0b4f3a]">
                {CURRENCY_PRESETS.find((c) => c.code === currencyCode)?.label}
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
              Nominal Cepat ({currencyCode}):
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                CURRENCY_PRESETS.find((c) => c.code === currencyCode)?.presets ??
                [5, 10, 20, 50, 100]
              ).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleSarChange(String(preset))}
                  className="px-3.5 py-2 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] hover:border-[#0b4f3a] text-sm font-mono font-bold cursor-pointer"
                >
                  {preset} {currencyCode}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-4 text-sm text-emerald-950">
            <strong>
              {Number(sarAmount || 0).toLocaleString("id-ID")} {currencyCode}
            </strong>{" "}
            ≈{" "}
            <strong className="text-lg text-[#0b4f3a]">
              Rp {Number(idrAmount || 0).toLocaleString("id-ID")}
            </strong>
          </div>
        </div>
      ) : null}

      {/* TAB 5: PACKING CHECKLIST */}
      {tab === "checklist" ? (
        <div className="space-y-4">
          {/* PERINGATAN KABIN / BAGASI DITARUH DI PALING ATAS */}
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 text-xs sm:text-sm text-red-950 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <strong>⚠️ BACA SEBELUM PACKING (ANTI DISITA BANDARA):</strong>{" "}
              <strong>Gunting kecil tahallul &amp; cairan &gt;100 ml</strong>{" "}
              WAJIB masuk koper bagasi tercatat (bukan tas kabin!). Sebaliknya,{" "}
              <strong>Powerbank (maks 20.000 mAh) &amp; obat rutin</strong>{" "}
              WAJIB dibawa di tas kabin (dilarang masuk bagasi bawah).
            </div>
          </div>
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

      {/* Fullscreen Ultra Battery Saver (AMOLED Pure Black) Modal */}
      {batterySaverActive ? (
        <div className="fixed inset-0 z-50 bg-black text-zinc-100 p-6 flex flex-col justify-between overflow-y-auto">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <BatteryCharging className="w-4 h-4" />
              MODE HEMAT BATERAI DARURAT
            </span>
            <button
              type="button"
              onClick={() => setBatterySaverActive(false)}
              className="px-3 py-1.5 rounded-lg border border-zinc-700 text-xs font-bold text-zinc-300 cursor-pointer"
            >
              Keluar Mode
            </button>
          </div>

          <div className="max-w-md w-full mx-auto space-y-5 my-6">
            <div className="text-center">
              <p className="text-6xl font-mono font-extrabold text-white tracking-tight">
                {clockText}
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                {idCard.fullName || "Jamaah Indonesia"} • {idCard.kloter}
              </p>
            </div>

            <Link
              href="/lacak"
              onClick={() => setBatterySaverActive(false)}
              className="block w-full py-4 rounded-2xl bg-red-700 text-white text-center font-extrabold text-base border border-red-500"
            >
              🆘 BUKA SOS / KIRIM LOKASI
            </Link>

            <div className="rounded-2xl border border-zinc-800 p-4 space-y-2 text-xs">
              <p className="text-amber-400 font-bold uppercase">
                Hotel &amp; Muthawwif
              </p>
              <p>
                <strong>Makkah:</strong> {idCard.hotelMakkah || "-"}
              </p>
              <p>
                <strong>Madinah:</strong> {idCard.hotelMadinah || "-"}
              </p>
              <p>
                <strong>Kamar:</strong>{" "}
                {hotelRoom.roomNumber || hotelRoom.tower || "Belum dicatat"}
              </p>
              <p>
                <strong>Muthawwif:</strong> {idCard.guideName} ({idCard.guidePhone})
              </p>
            </div>

            {spots.length > 0 ? (
              <div className="rounded-2xl border border-zinc-800 p-4 space-y-1 text-xs">
                <p className="text-emerald-400 font-bold uppercase">
                  Pintu / Penanda Terakhir
                </p>
                <p className="font-bold text-sm text-white">
                  {spots[0].kind}: {spots[0].label}
                </p>
                {spots[0].note ? (
                  <p className="text-zinc-400">{spots[0].note}</p>
                ) : null}
              </div>
            ) : null}
          </div>

          <p className="text-center text-[11px] text-zinc-500">
            Darurat Saudi: 911 / 997 • Turunkan kecerahan layar untuk hemat daya
            maksimal.
          </p>
        </div>
      ) : null}

      {/* Fullscreen Lightstick Beacon Modal */}
      {beaconActive ? (
        <div
          onClick={() => setBeaconActive(false)}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center cursor-pointer ${
            beaconColor === "emerald"
              ? "bg-emerald-500 text-white"
              : beaconColor === "amber"
                ? "bg-amber-400 text-black"
                : beaconColor === "red"
                  ? "bg-red-600 text-white"
                  : "bg-white text-black"
          } ${beaconBlink ? "animate-pulse" : ""}`}
        >
          <p className="text-4xl sm:text-6xl font-black tracking-wide uppercase leading-tight break-words max-w-3xl">
            {beaconText || "SAYA DI SINI"}
          </p>
          <p className="mt-8 text-sm font-bold opacity-80 px-4 py-2 rounded-full border border-current">
            Ketuk di mana saja untuk mematikan suar layar
          </p>
        </div>
      ) : null}

      {/* Fullscreen ID Card Modal with Scannable QR */}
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
            <div className="flex justify-center">
              <QrCodeBox
                value={idCardQrValue}
                size={165}
                label="Scan QR untuk hubungi Muthawwif"
              />
            </div>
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
