"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  ExternalLink,
  Home,
  Landmark,
  ScrollText,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import {
  POST_RETURN_DUAS,
  SELECTED_SURAHS,
  ZIARAH_KUBUR_GUIDE,
  ZIARAH_PLACES,
} from "@/data/ziarah";
import { playSpeech, stopSpeech } from "@/lib/audio";
import HubSubNav from "@/components/HubSubNav";

const WALI_SONGO_PROFILES = [
  { no: 1, title: "Sunan Gresik", realName: "Syekh Maulana Malik Ibrahim", city: "Gresik, Jawa Timur", focus: "Perintis dakwah Islam di Jawa melalui perdagangan, pertanian & pengobatan." },
  { no: 2, title: "Sunan Ampel", realName: "Raden Rahmat", city: "Surabaya, Jawa Timur", focus: "Pendiri Pesantren Ampeldenta & ajaran Moh Limo; guru para wali." },
  { no: 3, title: "Sunan Bonang", realName: "Maulana Makhdum Ibrahim", city: "Tuban, Jawa Timur", focus: "Putra Sunan Ampel; berdakwah melalui sastra suluk & gamelan bonang." },
  { no: 4, title: "Sunan Drajat", realName: "Raden Qasim", city: "Lamongan, Jawa Timur", focus: "Dakwah kepedulian sosial, santunan fakir miskin & Catur Piwulang." },
  { no: 5, title: "Sunan Giri", realName: "Raden Paku (Prabu Satmata)", city: "Gresik, Jawa Timur", focus: "Pengembang pesantren & penyebaran Islam hingga Maluku dan Nusantara Timur." },
  { no: 6, title: "Sunan Kalijaga", realName: "Raden Mas Said", city: "Demak (Kadilangu), Jawa Tengah", focus: "Berdakwah santun melalui budaya Jawa, wayang, tembang & arsitektur Masjid Demak." },
  { no: 7, title: "Sunan Kudus", realName: "Syekh Ja'far Shadiq", city: "Kudus, Jawa Tengah", focus: "Toleransi beragama yang tinggi & pendiri Masjid Menara Kudus." },
  { no: 8, title: "Sunan Muria", realName: "Raden Umar Said", city: "Kudus (Gunung Muria), Jawa Tengah", focus: "Putra Sunan Kalijaga; berdakwah ke masyarakat pedesaan, petani & nelayan." },
  { no: 9, title: "Sunan Gunung Jati", realName: "Syarif Hidayatullah", city: "Cirebon, Jawa Barat", focus: "Penyebar Islam di Jawa Barat & pendiri Kesultanan Cirebon serta Banten." },
];

function speakText(text: string, lang: "ar-SA" | "id-ID") {
  void playSpeech(text, lang === "ar-SA" ? "ar" : "id");
}

function ZiarahContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const [tab, setTab] = useState<"direktori" | "tahlil" | "surah" | "pulang">(
    initialTab === "tahlil" ||
      initialTab === "surah" ||
      initialTab === "pulang"
      ? initialTab
      : "direktori"
  );

  const [regionFilter, setRegionFilter] = useState<
    "Semua" | "Wali Songo & Nusantara" | "Umroh Plus (Turki / Aqsha / Mesir)"
  >("Semua");
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const toggleNarration = (id: string, text: string) => {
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

  const filteredPlaces = ZIARAH_PLACES.filter(
    (p) => regionFilter === "Semua" || p.region === regionFilter
  );

  return (
    <div className="space-y-5">
      <HubSubNav group="ibadah" />
      <div>
        <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
          <Landmark className="w-6 h-6 text-[#0b4f3a]" />
          Ziarah Nusantara &amp; Plus, Tahlil &amp; Surah Pilihan
        </h1>
        <p className="text-sm text-[#52635c]">
          Panduan lengkap bagi peziarah Wali Songo, wisata religi Nusantara,
          Umroh Plus (Turki/Aqsha/Mesir), ziarah kubur &amp; tahlil ringkas,
          bacaan surah offline, dan doa pasca-pulang.
        </p>
      </div>

      {/* Scrollable Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar bg-white p-1.5 rounded-2xl border border-[#e5e0d5]">
        {[
          { id: "direktori", label: "Ziarah Wali Songo & Plus", icon: Landmark },
          { id: "tahlil", label: "Ziarah Kubur & Tahlil", icon: ScrollText },
          { id: "surah", label: "Surah Pilihan Offline", icon: BookOpen },
          { id: "pulang", label: "Doa Pasca-Pulang", icon: Home },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setTab(
                  item.id as "direktori" | "tahlil" | "surah" | "pulang"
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

      {/* TAB 1: WALI SONGO & UMROH PLUS */}
      {tab === "direktori" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                "Semua",
                "Wali Songo & Nusantara",
                "Umroh Plus (Turki / Aqsha / Mesir)",
              ] as const
            ).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegionFilter(r)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  regionFilter === r
                    ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                    : "bg-white text-[#17231e] border-[#e5e0d5]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPlaces.map((pl) => {
              const isPlaying = speakingId === pl.id;
              return (
                <article
                  key={pl.id}
                  className="bg-white rounded-2xl border border-[#e5e0d5] p-5 flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0b4f3a] border border-emerald-200">
                        {pl.region}
                      </span>
                      <span className="text-xs font-semibold text-[#52635c]">
                        {pl.location}
                      </span>
                    </div>
                    <h2 className="font-bold text-lg text-[#17231e]">
                      {pl.name}
                    </h2>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#f6ecd2]/70 text-[#7a5811] text-xs font-semibold">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>{pl.highlight}</span>
                    </div>
                    <p className="text-sm text-[#17231e] leading-relaxed">
                      {pl.description}
                    </p>
                    <p className="text-xs text-[#52635c] bg-[#faf8f3] p-3 rounded-xl border border-[#f0ece3]">
                      <strong>Tips Peziarah:</strong> {pl.tips}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        toggleNarration(
                          pl.id,
                          `${pl.name} di ${pl.location}. ${pl.highlight}. ${pl.description} Tips: ${pl.tips}`
                        )
                      }
                      className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                        isPlaying
                          ? "bg-red-600 text-white border-red-600"
                          : "bg-[#f6ecd2] text-[#7a5811] border-[#e5c774]"
                      }`}
                    >
                      {isPlaying ? (
                        <>
                          <Square className="w-3.5 h-3.5" /> Hentikan Audio
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4" /> Audio Kisah
                        </>
                      )}
                    </button>

                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${pl.lat},${pl.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white text-xs font-bold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Rute Google Maps
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Ringkasan Biografi & Silsilah 9 Wali Songo */}
          <section className="bg-white rounded-3xl border border-[#e5e0d5] p-5 space-y-3.5">
            <div>
              <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <Landmark className="w-5 h-5 text-[#c89b3c]" />
                Ringkasan Biografi &amp; Lokasi 9 Wali Songo
              </h2>
              <p className="text-xs text-[#52635c]">
                Kenali nama asli, wilayah dakwah, dan keteladanan para wali
                sebelum berziarah.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {WALI_SONGO_PROFILES.map((w) => (
                <div
                  key={w.no}
                  className="rounded-2xl bg-[#faf8f3] border border-[#e5e0d5] p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#0b4f3a]">
                      {w.no}. {w.title}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#e5e0d5] text-[#8a6518]">
                      {w.city.split(",")[0]}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#17231e]">
                    {w.realName}
                  </p>
                  <p className="text-[11px] text-[#52635c] leading-relaxed">
                    {w.focus}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 2: PANDUAN ZIARAH KUBUR & TAHLIL RINGKAS */}
      {tab === "tahlil" ? (
        <div className="space-y-5">
          {/* PERINGATAN ADAB & LARANGAN DITARUH DI PALING ATAS */}
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 space-y-2">
            <h2 className="font-bold text-sm sm:text-base text-amber-950 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
              ⚠️ BACA DULU: Adab &amp; Larangan Penting Sebelum Ziarah Kubur
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-amber-950">
              <li>
                <strong>Luruskan niat &amp; tauhid:</strong> Ziarah kubur
                bertujuan mengingat akhirat dan <strong>mendoakan</strong>{" "}
                penghuni kubur — dilarang meminta hajat kepada penghuni kubur
                atau menganggap nisan memiliki kekuatan gaib.
              </li>
              {ZIARAH_KUBUR_GUIDE.etiquette.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-base text-[#17231e]">
                Salam Masuk Area Pemakaman
              </h2>
              <button
                type="button"
                onClick={() =>
                  speakText(ZIARAH_KUBUR_GUIDE.salamArabic, "ar-SA")
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-[#0b4f3a] text-xs font-bold cursor-pointer"
              >
                <Volume2 className="w-4 h-4" /> Audio Arab
              </button>
            </div>
            <p className="font-arabic text-2xl text-right bg-[#faf8f3] p-4 rounded-xl">
              {ZIARAH_KUBUR_GUIDE.salamArabic}
            </p>
            <p className="text-xs italic text-[#0b4f3a]">
              {ZIARAH_KUBUR_GUIDE.salamLatin}
            </p>
            <p className="text-xs sm:text-sm text-[#52635c]">
              &ldquo;{ZIARAH_KUBUR_GUIDE.salamMeaning}&rdquo;
            </p>
          </div>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#17231e]">
              Susunan Bacaan Tahlil &amp; Doa Arwah Ringkas
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {ZIARAH_KUBUR_GUIDE.tahlilShort.map((step, i) => (
                <div
                  key={step.label}
                  className="bg-white rounded-2xl border border-[#e5e0d5] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0b4f3a]">
                      {i + 1}. {step.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(step.arabic, "ar-SA")}
                      className="text-xs font-bold text-[#0b4f3a] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Audio
                    </button>
                  </div>
                  <p className="font-arabic text-2xl text-right bg-[#faf8f3] p-3 rounded-xl">
                    {step.arabic}
                  </p>
                  <p className="text-xs italic text-[#52635c]">{step.latin}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 3: SURAH PILIHAN OFFLINE */}
      {tab === "surah" ? (
        <div className="space-y-4">
          {SELECTED_SURAHS.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold text-base sm:text-lg text-[#17231e]">
                    {s.title}
                  </h2>
                  <p className="text-xs font-semibold text-[#8a6518]">
                    {s.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(s.arabic, "ar-SA")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-[#0b4f3a] text-xs font-bold shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" /> Audio
                </button>
              </div>
              <p className="font-arabic text-2xl sm:text-3xl text-right bg-[#faf8f3] p-4 rounded-xl border border-[#f0ece3]">
                {s.arabic}
              </p>
              <p className="text-xs sm:text-sm italic text-[#0b4f3a]">
                {s.latin}
              </p>
              <p className="text-xs sm:text-sm text-[#52635c] leading-relaxed">
                {s.translation}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {/* TAB 4: DOA PASCA-PULANG & MENYAMBUT TAMU */}
      {tab === "pulang" ? (
        <div className="space-y-4">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 text-sm text-emerald-950 space-y-1">
            <h2 className="font-bold text-base">
              Menjaga Kemabruran Sepulang dari Tanah Suci
            </h2>
            <p className="text-xs sm:text-sm">
              Tanda Haji &amp; Umroh mabrur adalah meningkatnya kelembutan tutur
              kata, kedermawanan, dan istiqamah menjaga sholat berjamaah setelah
              kembali ke tanah air.
            </p>
          </div>

          {POST_RETURN_DUAS.map((d) => (
            <div
              key={d.title}
              className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-base text-[#17231e]">
                  {d.title}
                </h3>
                <button
                  type="button"
                  onClick={() => speakText(d.arabic, "ar-SA")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-[#0b4f3a] text-xs font-bold shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" /> Audio
                </button>
              </div>
              <p className="font-arabic text-2xl text-right bg-[#faf8f3] p-4 rounded-xl">
                {d.arabic}
              </p>
              <p className="text-xs sm:text-sm italic text-[#0b4f3a]">
                {d.latin}
              </p>
              <p className="text-xs sm:text-sm text-[#52635c]">
                Artinya: &ldquo;{d.meaning}&rdquo;
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function ZiarahPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-[#52635c]">
          Memuat panduan ziarah...
        </div>
      }
    >
      <ZiarahContent />
    </Suspense>
  );
}
