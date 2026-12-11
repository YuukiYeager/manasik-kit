"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type HubGroup = "sholat" | "ibadah" | "alat";

const HUB_ITEMS: Record<HubGroup, { href: string; label: string }[]> = {
  sholat: [
    { href: "/sholat", label: "Jadwal Sholat" },
    { href: "/kiblat", label: "Kompas Kiblat" },
    { href: "/cek-daerah", label: "Cek Daerah Lain" },
  ],
  ibadah: [
    { href: "/manasik", label: "Manasik, Counter & Doa" },
    { href: "/ibadah", label: "Titipan Doa, Tasbih & Jenazah" },
    { href: "/panduan", label: "Denah SVG, Fiqih & Jumrah" },
    { href: "/ziarah", label: "Ziarah, Tahlil & Surah" },
    { href: "/quran", label: "Al-Qur'an Utsmani" },
  ],
  alat: [
    { href: "/tools", label: "Pintu/Bus, Suar, Cuaca & ID QR" },
    { href: "/perjalanan", label: "Budget, Bagasi, Obat & Jurnal" },
    { href: "/persiapan", label: "Countdown, Brankas & SIM" },
    { href: "/paspor-ziarah", label: "Paspor Ziarah Digital" },
  ],
};

export default function HubSubNav({ group }: { group: HubGroup }) {
  const pathname = usePathname();
  const items = HUB_ITEMS[group];

  return (
    <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition-colors ${
              active
                ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                : "bg-white text-[#52635c] border-[#e5e0d5] hover:border-[#0b4f3a]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
