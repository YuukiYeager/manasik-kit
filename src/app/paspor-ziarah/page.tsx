"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  RotateCcw,
  Search,
  Stamp,
} from "lucide-react";
import { DESTINATIONS, type DestinationCity } from "@/data/destinations";
import HubSubNav from "@/components/HubSubNav";

const CITIES: ("Semua" | DestinationCity)[] = [
  "Semua",
  "Makkah",
  "Madinah",
  "Jeddah",
  "Thaif",
  "Wali Songo",
  "Umroh Plus",
];

export default function PasporZiarahPage() {
  const [visitedMap, setVisitedMap] = useState<Record<string, string>>({});
  const [city, setCity] = useState<"Semua" | DestinationCity>("Semua");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "visited" | "unvisited"
  >("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("manasik_visited_dest_v1");
      if (saved) setVisitedMap(JSON.parse(saved));
    } catch {}
  }, []);

  const toggleVisited = (id: string) => {
    setVisitedMap((prev) => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
      } else {
        next[id] = new Date().toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      }
      try {
        localStorage.setItem("manasik_visited_dest_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const resetAll = () => {
    setVisitedMap({});
    try {
      localStorage.removeItem("manasik_visited_dest_v1");
    } catch {}
  };

  const visitedCount = Object.keys(visitedMap).length;
  const pct =
    DESTINATIONS.length > 0
      ? Math.round((visitedCount / DESTINATIONS.length) * 100)
      : 0;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DESTINATIONS.filter((item) => {
      if (city !== "Semua" && item.city !== city) return false;
      const isVisited = Boolean(visitedMap[item.id]);
      if (statusFilter === "visited" && !isVisited) return false;
      if (statusFilter === "unvisited" && isVisited) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [city, statusFilter, query, visitedMap]);

  return (
    <div className="space-y-5">
      <HubSubNav group="alat" />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
            <Stamp className="w-6 h-6 text-[#0b4f3a]" />
            Paspor Ziarah Digital
          </h1>
          <p className="text-sm text-[#52635c]">
            Catat dan stempel lokasi ziarah yang sudah Anda kunjungi sebagai
            kenang-kenangan perjalanan ibadah.
          </p>
        </div>

        <Link
          href="/destinasi"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#e5e0d5] hover:border-[#0b4f3a] text-xs font-bold text-[#0b4f3a]"
        >
          <MapPin className="w-3.5 h-3.5" />
          Lihat Info &amp; Audio Destinasi
        </Link>
      </div>

      {/* Progress Card */}
      <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-0.5">
          <p className="text-xs font-bold uppercase text-[#0b4f3a]">
            Progres Kunjungan Ziarah
          </p>
          <p className="text-lg font-extrabold text-[#17231e]">
            {visitedCount} / {DESTINATIONS.length} Lokasi Sudah Dikunjungi ({pct}
            %)
          </p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="w-full sm:w-56 h-3 rounded-full bg-white border border-emerald-200 overflow-hidden">
            <div
              className="h-full bg-[#0b4f3a] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          {visitedCount > 0 ? (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-emerald-200 text-[11px] font-bold text-red-700 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          ) : null}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#52635c] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari tempat ziarah (mis. Quba, Gua Hira, Raudhah)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-sm focus:outline-none focus:border-[#0b4f3a]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CITIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCity(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                city === c
                  ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                  : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all", label: "Semua" },
            { id: "visited", label: "Sudah Distempel" },
            { id: "unvisited", label: "Belum Dikunjungi" },
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() =>
                setStatusFilter(st.id as "all" | "visited" | "unvisited")
              }
              className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                statusFilter === st.id
                  ? "bg-[#f6ecd2] text-[#7a5811] border-[#c89b3c]"
                  : "bg-white text-[#52635c] border-[#e5e0d5]"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Checklist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((item) => {
          const stampedDate = visitedMap[item.id];
          return (
            <div
              key={item.id}
              className={`rounded-2xl border p-4 flex items-center justify-between gap-3 transition-colors ${
                stampedDate
                  ? "bg-emerald-50/50 border-emerald-300"
                  : "bg-white border-[#e5e0d5]"
              }`}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#0b4f3a] border border-emerald-200">
                    {item.city}
                  </span>
                  <span className="text-[11px] text-[#52635c]">
                    {item.category}
                  </span>
                </div>
                <p className="font-bold text-sm sm:text-base text-[#17231e] truncate">
                  {item.name}
                </p>
                <div className="flex items-center gap-3 text-xs text-[#52635c]">
                  <span>{item.distanceLabel}</span>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#0b4f3a] font-bold hover:underline"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Maps
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleVisited(item.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  stampedDate
                    ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                    : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5] hover:border-[#0b4f3a]"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{stampedDate ? stampedDate : "Stempel"}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
