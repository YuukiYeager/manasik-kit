"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookMarked,
  BookOpen,
  Clock,
  Globe2,
  Home,
  Languages,
  MapPin,
  Menu,
  Moon,
  Radio,
  Sun,
  Type,
  WifiOff,
  Wrench,
  X,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPaths: string[];
  badge?: string;
}

const CORE_NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Beranda",
    shortLabel: "Beranda",
    icon: Home,
    matchPaths: ["/"],
  },
  {
    href: "/sholat",
    label: "Sholat & Kiblat",
    shortLabel: "Sholat",
    icon: Clock,
    matchPaths: ["/sholat", "/kiblat"],
  },
  {
    href: "/cek-daerah",
    label: "Cek Daerah Lain",
    shortLabel: "Daerah",
    icon: Globe2,
    matchPaths: ["/cek-daerah"],
  },
  {
    href: "/lacak",
    label: "SOS & Lacak Jamaah",
    shortLabel: "SOS",
    icon: Radio,
    matchPaths: ["/lacak"],
    badge: "SOS",
  },
  {
    href: "/manasik",
    label: "Ibadah, Manasik & Fiqih",
    shortLabel: "Ibadah",
    icon: BookOpen,
    matchPaths: ["/manasik", "/ibadah", "/panduan", "/ziarah"],
  },
  {
    href: "/quran",
    label: "Al-Qur'an (Rasm Utsmani)",
    shortLabel: "Al-Qur'an",
    icon: BookMarked,
    matchPaths: ["/quran"],
  },
  {
    href: "/destinasi",
    label: "Destinasi & Ziarah",
    shortLabel: "Destinasi",
    icon: MapPin,
    matchPaths: ["/destinasi"],
  },
  {
    href: "/terjemahan",
    label: "Terjemahan & Suara Arab",
    shortLabel: "Arab",
    icon: Languages,
    matchPaths: ["/terjemahan"],
  },
  {
    href: "/tools",
    label: "Alat Bantu & Persiapan",
    shortLabel: "Alat",
    icon: Wrench,
    matchPaths: ["/tools", "/perjalanan", "/persiapan", "/paspor-ziarah"],
  },
];

// Clean 5-button ergonomic bottom navbar for mobile & tablet
const MOBILE_BOTTOM_TABS: NavItem[] = [
  CORE_NAV_ITEMS[0], // Beranda
  CORE_NAV_ITEMS[1], // Sholat & Kiblat
  CORE_NAV_ITEMS[3], // SOS (center red highlight)
  CORE_NAV_ITEMS[4], // Ibadah & Manasik
  CORE_NAV_ITEMS[8], // Alat Bantu
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [elderlyMode, setElderlyMode] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const secretTapRef = useRef<{ count: number; firstAt: number }>({
    count: 0,
    firstAt: 0,
  });
  const singleTapNavTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSecretLogoTap = () => {
    if (singleTapNavTimerRef.current) {
      clearTimeout(singleTapNavTimerRef.current);
      singleTapNavTimerRef.current = null;
    }

    const now = Date.now();
    const cur = secretTapRef.current;
    if (now - cur.firstAt > 3000) {
      secretTapRef.current = { count: 1, firstAt: now };
      singleTapNavTimerRef.current = setTimeout(() => {
        if (secretTapRef.current.count === 1) {
          secretTapRef.current = { count: 0, firstAt: 0 };
          router.push("/");
        }
      }, 350);
      return;
    }
    const nextCount = cur.count + 1;
    secretTapRef.current = { count: nextCount, firstAt: cur.firstAt };
    if (nextCount >= 5) {
      secretTapRef.current = { count: 0, firstAt: 0 };
      router.push("/admin");
    }
  };

  useEffect(() => {
    return () => {
      if (singleTapNavTimerRef.current) {
        clearTimeout(singleTapNavTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      const savedElderly = localStorage.getItem("manasik_elderly_mode") === "1";
      setElderlyMode(savedElderly);
      document.documentElement.classList.toggle("elderly-mode", savedElderly);
      setDarkMode(document.documentElement.classList.contains("dark"));
    } catch {}

    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const syncOnline = () => setIsOffline(!navigator.onLine);
    syncOnline();
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);
    return () => {
      window.removeEventListener("online", syncOnline);
      window.removeEventListener("offline", syncOnline);
    };
  }, []);

  const toggleElderlyMode = () => {
    setElderlyMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("elderly-mode", next);
      try {
        localStorage.setItem("manasik_elderly_mode", next ? "1" : "0");
      } catch {}
      return next;
    });
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      try {
        localStorage.setItem("manasik_dark_mode", next ? "1" : "0");
      } catch {}
      return next;
    });
  };

  const isNavActive = (item: NavItem) => item.matchPaths.includes(pathname);

  return (
    <div className="min-h-screen bg-[#faf8f3] text-[#17231e] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar — Compact 9 Core Hubs */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 bg-[#0b4f3a] dark:bg-[#07261c] text-white border-r border-emerald-950/30 z-30">
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSecretLogoTap}
              aria-label="Beranda Manasik Kit"
              className="w-11 h-11 rounded-2xl bg-[#122720] border border-[#e5c774]/60 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <span className="font-arabic text-2xl text-[#e5c774] !leading-none -translate-y-1 select-none">
                م
              </span>
            </button>
            <Link href="/" className="min-w-0">
              <h1 className="font-bold text-lg tracking-tight leading-tight">
                Manasik Kit
              </h1>
              <p className="text-xs text-emerald-200/80">
                Pendamping Haji &amp; Umroh
              </p>
            </Link>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
          {CORE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-white text-[#0b4f3a] dark:bg-[#e5c774] dark:text-[#08130f] shadow-sm font-bold"
                    : "text-emerald-100/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge ? (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 bg-red-600 text-white">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={toggleDarkMode}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                darkMode
                  ? "bg-[#e5c774] text-[#08130f]"
                  : "bg-white/10 text-emerald-100 hover:bg-white/15"
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{darkMode ? "Terang" : "Gelap"}</span>
            </button>

            <button
              type="button"
              onClick={toggleElderlyMode}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                elderlyMode
                  ? "bg-[#e5c774] text-[#08130f]"
                  : "bg-white/10 text-emerald-100 hover:bg-white/15"
              }`}
            >
              <Type className="w-4 h-4" />
              <span>{elderlyMode ? "A+ ON" : "Lansia"}</span>
            </button>
          </div>
          <p className="text-[11px] text-emerald-200/70 px-1 text-center">
            Hotline Darurat Saudi: <strong>911 / 997</strong>
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen min-w-0">
        {/* Clean Mobile & Tablet Top Bar */}
        <header className="sticky top-0 z-30 bg-[#faf8f3]/95 backdrop-blur border-b border-[#e5e0d5] lg:hidden">
          <div className="px-3.5 h-15 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={handleSecretLogoTap}
                aria-label="Beranda Manasik Kit"
                className="w-9 h-9 rounded-xl bg-[#0b4f3a] border border-[#d4af57]/60 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <span className="font-arabic text-xl text-[#e5c774] !leading-none -translate-y-0.5 select-none">
                  م
                </span>
              </button>
              <Link href="/" className="min-w-0">
                <span className="font-bold text-base text-[#0b4f3a] block leading-tight truncate">
                  Manasik Kit
                </span>
                <span className="text-[11px] text-[#52635c] block leading-none">
                  Haji &amp; Umroh
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label="Ubah tema gelap atau terang"
                className={`p-2 rounded-lg border transition-colors ${
                  darkMode
                    ? "bg-[#e5c774] text-[#08130f] border-[#e5c774]"
                    : "bg-white text-[#17231e] border-[#e5e0d5]"
                }`}
              >
                {darkMode ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={toggleElderlyMode}
                aria-label="Ubah ukuran teks untuk lansia"
                className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-bold border transition-colors ${
                  elderlyMode
                    ? "bg-[#0b4f3a] text-[#e5c774] border-[#0b4f3a]"
                    : "bg-white text-[#17231e] border-[#e5e0d5]"
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                <span>{elderlyMode ? "A+" : "A"}</span>
              </button>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Buka menu"
                className="p-2 rounded-lg bg-white border border-[#e5e0d5] text-[#0b4f3a]"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Clean Slide-over Menu Drawer */}
        {drawerOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="fixed right-0 top-0 bottom-0 w-76 max-w-[86vw] bg-[#0b4f3a] dark:bg-[#07261c] text-white p-5 flex flex-col shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-white/15">
                <div>
                  <h2 className="font-bold text-base">Menu Manasik Kit</h2>
                  <p className="text-xs text-emerald-200/80">
                    Ringkas &amp; mudah dipakai
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg bg-white/10 text-white"
                  aria-label="Tutup menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto py-4 space-y-1.5">
                {CORE_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isNavActive(item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium ${
                        active
                          ? "bg-white text-[#0b4f3a] dark:bg-[#e5c774] dark:text-[#08130f] font-bold"
                          : "text-emerald-50 hover:bg-white/10"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      {item.badge ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600 text-white">
                          {item.badge}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        ) : null}

        {/* Page Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 pb-24 lg:pb-10 min-w-0">
          {isOffline ? (
            <div className="mb-4 rounded-2xl bg-amber-50 border border-amber-300 px-4 py-2.5 text-xs font-semibold text-amber-950 flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Mode Offline Aktif — Fitur ibadah, kiblat, manasik, doa &amp;
                kartu ID tetap berfungsi.
              </span>
            </div>
          ) : null}
          {children}
        </main>

        {/* Bottom Navbar (Mobile & Tablet) */}
        <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-[#e5e0d5] lg:hidden shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
          <div className="grid grid-cols-5 h-16 px-1 max-w-xl mx-auto">
            {MOBILE_BOTTOM_TABS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item);
              const isSos = item.href === "/lacak";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                    isSos
                      ? "text-red-600 dark:text-red-400 font-bold"
                      : active
                        ? "text-[#0b4f3a] font-bold"
                        : "text-[#52635c]"
                  }`}
                >
                  <div
                    className={`p-1.5 rounded-xl transition-all ${
                      isSos
                        ? "bg-red-600 text-white shadow-sm px-3"
                        : active
                          ? "bg-emerald-50 text-[#0b4f3a]"
                          : ""
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] leading-none mt-0.5">
                    {item.shortLabel}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
