"use client";

import React, { useState } from "react";
import {
  Clock,
  ExternalLink,
  Lightbulb,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import {
  DESTINATIONS,
  type DestinationCategory,
  type DestinationCity,
} from "@/data/destinations";

const CITIES: ("Semua" | DestinationCity)[] = [
  "Semua",
  "Makkah",
  "Madinah",
  "Jeddah",
];

const CATEGORIES: ("Semua" | DestinationCategory)[] = [
  "Semua",
  "Ibadah Utama",
  "Ziarah Bersejarah",
  "Kuliner & Halal",
  "Belanja & Oleh-oleh",
  "Kesehatan & Layanan",
];

export default function DestinasiPage() {
  const [city, setCity] = useState<"Semua" | DestinationCity>("Semua");
  const [category, setCategory] = useState<"Semua" | DestinationCategory>("Semua");
  const [query, setQuery] = useState("");

  const filtered = DESTINATIONS.filter((item) => {
    if (city !== "Semua" && item.city !== city) return false;
    if (category !== "Semua" && item.category !== category) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.city.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
          <MapPin className="w-6 h-6 text-[#0b4f3a]" />
          Destinasi &amp; Rekomendasi Jamaah
        </h1>
        <p className="text-sm text-[#52635c]">
          Panduan tempat ibadah, ziarah bersejarah, kuliner halal &amp; Indonesia,
          pasar oleh-oleh, hingga rumah sakit darurat di Makkah, Madinah, dan
          Jeddah.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#52635c] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari destinasi (mis. Quba, Al Baik, Kurma, Gua Hira, RS)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-sm focus:outline-none focus:border-[#0b4f3a]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CITIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCity(c)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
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
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                category === cat
                  ? "bg-[#f6ecd2] text-[#7a5811] border-[#c89b3c]"
                  : "bg-white text-[#52635c] border-[#e5e0d5]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs font-semibold text-[#52635c]">
        Menampilkan {filtered.length} rekomendasi tempat
      </p>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}`;
          return (
            <article
              key={item.id}
              className="bg-white rounded-2xl border border-[#e5e0d5] p-5 flex flex-col justify-between gap-4 hover:border-[#0b4f3a]/50 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0b4f3a] border border-emerald-200">
                      {item.city}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#faf8f3] text-[#52635c] border border-[#e5e0d5]">
                      {item.category}
                    </span>
                  </div>
                  <span className="font-arabic text-base text-[#0b4f3a] shrink-0">
                    {item.arabicName}
                  </span>
                </div>

                <div>
                  <h2 className="font-bold text-lg text-[#17231e] leading-snug">
                    {item.name}
                  </h2>
                  <p className="text-xs font-medium text-[#52635c] mt-0.5">
                    {item.distanceLabel}
                  </p>
                </div>

                {item.highlight ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f6ecd2]/70 text-[#7a5811] text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.highlight}</span>
                  </div>
                ) : null}

                <p className="text-sm text-[#17231e] leading-relaxed">
                  {item.description}
                </p>

                <div className="text-xs text-[#52635c] flex items-start gap-2 bg-[#faf8f3] p-3 rounded-xl border border-[#f0ece3]">
                  <Clock className="w-4 h-4 text-[#0b4f3a] shrink-0 mt-0.5" />
                  <span>
                    <strong>Waktu Terbaik:</strong> {item.bestTime}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-[#0b4f3a] flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5" />
                    Tips untuk Jamaah:
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-[#52635c]">
                    {item.tips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white text-sm font-bold transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Buka Arah di Google Maps</span>
              </a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
