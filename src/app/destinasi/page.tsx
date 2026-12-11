"use client";

import React, { useEffect, useState } from "react";
import {
  Car,
  CheckCircle2,
  Clock,
  DoorOpen,
  ExternalLink,
  Lightbulb,
  MapPin,
  Pin,
  Search,
  Sparkles,
  Square,
  TrainFront,
  Volume2,
} from "lucide-react";
import {
  DESTINATIONS,
  type DestinationCategory,
  type DestinationCity,
} from "@/data/destinations";
import {
  FAIR_TRANSPORT_FARES,
  GATE_DIRECTORY,
  HARAMAIN_TRAIN_GUIDE,
} from "@/data/haramain";
import { playSpeech, stopSpeech } from "@/lib/audio";

const CITIES: ("Semua" | DestinationCity)[] = [
  "Semua",
  "Makkah",
  "Madinah",
  "Jeddah",
  "Thaif",
  "Wali Songo",
  "Umroh Plus",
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
  const [section, setSection] = useState<"ziarah" | "pintu" | "transport">(
    "ziarah"
  );
  const [city, setCity] = useState<"Semua" | DestinationCity>("Semua");
  const [category, setCategory] = useState<"Semua" | DestinationCategory>(
    "Semua"
  );
  const [query, setQuery] = useState("");
  const [mosqueFilter, setMosqueFilter] = useState<
    "Semua" | "Masjidil Haram" | "Masjid Nabawi"
  >("Semua");
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [pinnedDestIds, setPinnedDestIds] = useState<string[]>([]);
  const [visitedMap, setVisitedMap] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem("manasik_pinned_dest_v1");
      if (saved) setPinnedDestIds(JSON.parse(saved));
      const savedVisited = localStorage.getItem("manasik_visited_dest_v1");
      if (savedVisited) setVisitedMap(JSON.parse(savedVisited));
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

  const togglePinDest = (id: string) => {
    setPinnedDestIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [id, ...prev];
      try {
        localStorage.setItem("manasik_pinned_dest_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleAudioGuide = (id: string, text: string) => {
    if (speakingId === id) {
      stopSpeech();
      setSpeakingId(null);
      return;
    }
    void playSpeech(text, "id", {
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId((cur) => (cur === id ? null : cur)),
    });
  };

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
  }).sort((a, b) => {
    const ap = pinnedDestIds.includes(a.id) ? 1 : 0;
    const bp = pinnedDestIds.includes(b.id) ? 1 : 0;
    return bp - ap;
  });

  const filteredGates = GATE_DIRECTORY.filter(
    (g) => mosqueFilter === "Semua" || g.mosque === mosqueFilter
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
          <MapPin className="w-6 h-6 text-[#0b4f3a]" />
          Destinasi Ziarah, Direktori Pintu &amp; Transportasi
        </h1>
        <p className="text-sm text-[#52635c]">
          Rekomendasi ziarah &amp; kuliner lengkap dengan <strong>Audio Guide Sirah</strong>,
          direktori pintu Masjidil Haram &amp; Nabawi, serta panduan Kereta Cepat
          &amp; tarif wajar taksi.
        </p>
      </div>

      {/* Section Switcher */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar bg-white p-1.5 rounded-2xl border border-[#e5e0d5]">
        {[
          { id: "ziarah", label: "Ziarah & Audio Guide", icon: MapPin },
          { id: "pintu", label: "Direktori Pintu Haramain", icon: DoorOpen },
          { id: "transport", label: "Kereta Cepat & Tarif Taksi", icon: TrainFront },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() =>
                setSection(t.id as "ziarah" | "pintu" | "transport")
              }
              className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                section === t.id
                  ? "bg-[#0b4f3a] text-white"
                  : "text-[#52635c] hover:bg-[#faf8f3]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: ZIARAH & AUDIO GUIDE */}
      {section === "ziarah" ? (
        <>
          {/* Stempel Paspor Ziarah Digital */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase text-[#0b4f3a]">
                🛂 Paspor Ziarah Digital Anda
              </p>
              <p className="text-sm font-extrabold text-[#17231e]">
                {Object.keys(visitedMap).length} / {DESTINATIONS.length} Lokasi
                Sudah Dikunjungi
              </p>
            </div>
            <div className="w-full sm:w-56 h-2.5 rounded-full bg-white border border-emerald-200 overflow-hidden">
              <div
                className="h-full bg-[#0b4f3a] transition-all"
                style={{
                  width: `${Math.round(
                    (Object.keys(visitedMap).length / DESTINATIONS.length) * 100
                  )}%`,
                }}
              />
            </div>
          </div>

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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((item) => {
              const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}`;
              const isPlaying = speakingId === item.id;
              const narration = `${item.name} di ${item.city}. ${
                item.highlight ? item.highlight + ". " : ""
              }${item.description} Tips untuk jamaah: ${item.tips.join(" ")}`;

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
                        <button
                          type="button"
                          onClick={() => togglePinDest(item.id)}
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border cursor-pointer ${
                            pinnedDestIds.includes(item.id)
                              ? "bg-amber-500 text-white border-amber-500"
                              : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5]"
                          }`}
                        >
                          <Pin className="w-3 h-3" />
                          {pinnedDestIds.includes(item.id) ? "Di-Pin" : "Pin"}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleVisited(item.id)}
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border cursor-pointer ${
                            visitedMap[item.id]
                              ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                              : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5]"
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {visitedMap[item.id]
                            ? `Dikunjungi (${visitedMap[item.id]})`
                            : "Stempel"}
                        </button>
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => toggleAudioGuide(item.id, narration)}
                      className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                        isPlaying
                          ? "bg-red-600 text-white border-red-600"
                          : "bg-[#f6ecd2] text-[#7a5811] border-[#e5c774]"
                      }`}
                    >
                      {isPlaying ? (
                        <>
                          <Square className="w-3.5 h-3.5" />
                          <span>Hentikan Audio</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4" />
                          <span>Audio Guide Sirah</span>
                        </>
                      )}
                    </button>

                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white text-xs font-bold transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Rute Google Maps</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : null}

      {/* SECTION 2: DIREKTORI PINTU HARAMAIN */}
      {section === "pintu" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["Semua", "Masjidil Haram", "Masjid Nabawi"] as const).map(
              (m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMosqueFilter(m)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    mosqueFilter === m
                      ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                      : "bg-white text-[#17231e] border-[#e5e0d5]"
                  }`}
                >
                  {m}
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGates.map((g) => (
              <div
                key={g.id}
                className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0b4f3a] border border-emerald-200">
                    {g.mosque}
                  </span>
                  <span className="text-xs font-mono font-extrabold px-2.5 py-0.5 rounded-full bg-[#f6ecd2] text-[#7a5811]">
                    {g.gateNumber}
                  </span>
                </div>
                <h3 className="font-bold text-base text-[#17231e]">{g.name}</h3>
                <p className="text-xs sm:text-sm text-[#52635c]">{g.bestFor}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {g.facilities.map((fac) => (
                    <span
                      key={fac}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#faf8f3] border border-[#e5e0d5] text-[#17231e]"
                    >
                      ✓ {fac}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* SECTION 3: KERETA CEPAT HARAMAIN & ONGKOS WAJAR TAKSI */}
      {section === "transport" ? (
        <div className="space-y-6">
          <section className="bg-white rounded-3xl border border-[#e5e0d5] p-5 sm:p-6 space-y-4">
            <h2 className="font-bold text-lg text-[#17231e] flex items-center gap-2">
              <TrainFront className="w-5 h-5 text-[#0b4f3a]" />
              Panduan Kereta Cepat Haramain (HHR)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {HARAMAIN_TRAIN_GUIDE.routes.map((r) => (
                <div
                  key={`${r.from}-${r.to}`}
                  className="rounded-2xl bg-[#faf8f3] border border-[#e5e0d5] p-4 space-y-1"
                >
                  <p className="font-bold text-sm text-[#0b4f3a]">
                    {r.from} ↔ {r.to}
                  </p>
                  <p className="text-lg font-mono font-extrabold text-[#17231e]">
                    {r.duration}
                  </p>
                  <p className="text-xs text-[#52635c]">{r.note}</p>
                </div>
              ))}
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase text-amber-950">
                ⚠️ Aturan Koper Kereta Cepat (Sangat Ketat!)
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-amber-950">
                {HARAMAIN_TRAIN_GUIDE.luggageRules.map((rule, i) => (
                  <li key={i}>{rule}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-1 text-xs sm:text-sm text-[#52635c]">
              <p className="font-bold text-[#17231e]">Shuttle Bus Stasiun:</p>
              <ul className="list-disc pl-5 space-y-1">
                {HARAMAIN_TRAIN_GUIDE.shuttleTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="bg-white rounded-3xl border border-[#e5e0d5] p-5 sm:p-6 space-y-3 overflow-x-auto">
            <h2 className="font-bold text-lg text-[#17231e] flex items-center gap-2">
              <Car className="w-5 h-5 text-[#c89b3c]" />
              Estimasi Ongkos Wajar Taksi, Uber/Careem &amp; Bus
            </h2>
            <table className="w-full text-xs sm:text-sm text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-[#e5e0d5] text-[#52635c]">
                  <th className="py-2.5 pr-3 font-bold">Rute Populer</th>
                  <th className="py-2.5 px-2 font-bold">Taksi Resmi</th>
                  <th className="py-2.5 px-2 font-bold">Uber / Careem</th>
                  <th className="py-2.5 pl-2 font-bold">Tips Hemat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ece3]">
                {FAIR_TRANSPORT_FARES.map((f) => (
                  <tr key={f.route}>
                    <td className="py-3 pr-3 font-bold text-[#17231e]">
                      {f.route}
                    </td>
                    <td className="py-3 px-2 font-mono text-[#0b4f3a] font-semibold">
                      {f.taxi}
                    </td>
                    <td className="py-3 px-2 font-mono text-[#8a6518] font-semibold">
                      {f.app}
                    </td>
                    <td className="py-3 pl-2 text-[#52635c]">{f.tip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      ) : null}
    </div>
  );
}
