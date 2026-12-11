"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Award,
  Bell,
  BookOpenCheck,
  Bus,
  CheckCircle2,
  HeartHandshake,
  MessageCircle,
  Plane,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from "lucide-react";
import {
  BUS_TRAVEL_PLAYLIST,
  DZIKIR_PAGI_PETANG,
  DZIKIR_SETELAH_SHOLAT,
  JAMAK_QASHAR_WIZARD,
  MANASIK_QUIZ,
  MUSAFIR_AIRPLANE_GUIDE,
  RAUDHAH_BAQI_GUIDE,
  SHOLAT_JENAZAH_STEPS,
} from "@/data/ibadah";
import { playSpeech, stopSpeech } from "@/lib/audio";
import HubSubNav from "@/components/HubSubNav";

interface TitipanDoa {
  id: string;
  senderName: string;
  senderPhone?: string;
  prayerText: string;
  targetPlace: string;
  done: boolean;
}

const TARGET_PLACES = [
  "Depan Ka'bah / Multazam",
  "Raudhah (Masjid Nabawi)",
  "Padang Arafah",
  "Bukit Shafa / Marwah",
  "Saat Minum Zamzam",
];

function IbadahContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const [tab, setTab] = useState<
    "titipan" | "tasbih" | "jenazah" | "raudhah" | "kuis"
  >(
    initialTab === "tasbih" ||
      initialTab === "jenazah" ||
      initialTab === "raudhah" ||
      initialTab === "kuis"
      ? initialTab
      : "titipan"
  );

  // 1. Titipan Doa
  const [titipanList, setTitipanList] = useState<TitipanDoa[]>([]);
  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [prayerText, setPrayerText] = useState("");
  const [targetPlace, setTargetPlace] = useState(TARGET_PLACES[0]);

  // 2. Tasbih Digital, Dzikir Pagi/Petang/Ba'da Sholat & Pengingat
  const [tasbihCount, setTasbihCount] = useState(0);
  const [tasbihTarget, setTasbihTarget] = useState<33 | 100 | 0>(33);
  const [tasbihLabel, setTasbihLabel] = useState("Subhanallah (سُبْحَانَ اللهِ)");
  const [dzikirMode, setDzikirMode] = useState<"pagi" | "petang" | "sholat">(
    "pagi"
  );
  const [dzikirProgress, setDzikirProgress] = useState<Record<string, number>>(
    {}
  );
  const [remMorningOn, setRemMorningOn] = useState(false);
  const [remMorningTime, setRemMorningTime] = useState("05:30");
  const [remEveningOn, setRemEveningOn] = useState(false);
  const [remEveningTime, setRemEveningTime] = useState("16:15");
  const [remAfterPrayerOn, setRemAfterPrayerOn] = useState(false);
  const [remBanner, setRemBanner] = useState("");
  const [playlistActiveIdx, setPlaylistActiveIdx] = useState<number | null>(
    null
  );

  // 3. Jamak-Qashar Wizard
  const [jqScenarioId, setJqScenarioId] = useState(JAMAK_QASHAR_WIZARD[0].id);

  // 4. Khatam Al-Quran Tracker
  const [tripDays, setTripDays] = useState(9);
  const [completedJuz, setCompletedJuz] = useState<number[]>([]);

  // 5. Kuis Manasik & Audio Hafalan
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [audioRate, setAudioRate] = useState<1 | 0.75>(1);
  const [audioLoop, setAudioLoop] = useState<boolean>(false);
  const [playingText, setPlayingText] = useState<string>("");

  const speakArabic = (text: string) => {
    if (playingText === text) {
      stopSpeech();
      setPlayingText("");
      return;
    }
    setPlayingText(text);
    void playSpeech(text, "ar", {
      rate: audioRate,
      loop: audioLoop,
      onEnd: () => {
        setPlayingText((curr) => (curr === text ? "" : curr));
      },
    });
  };

  useEffect(() => {
    try {
      const savedTitipan = localStorage.getItem("manasik_titipan_doa");
      if (savedTitipan) setTitipanList(JSON.parse(savedTitipan));
      const savedJuz = localStorage.getItem("manasik_khatam_juz");
      if (savedJuz) setCompletedJuz(JSON.parse(savedJuz));
      const savedTasbih = localStorage.getItem("manasik_tasbih_count");
      if (savedTasbih) setTasbihCount(Number(savedTasbih) || 0);
      const savedDzRem = localStorage.getItem("manasik_dzikir_reminders_v1");
      if (savedDzRem) {
        const parsed = JSON.parse(savedDzRem);
        if (typeof parsed.morningOn === "boolean") setRemMorningOn(parsed.morningOn);
        if (parsed.morningTime) setRemMorningTime(parsed.morningTime);
        if (typeof parsed.eveningOn === "boolean") setRemEveningOn(parsed.eveningOn);
        if (parsed.eveningTime) setRemEveningTime(parsed.eveningTime);
        if (typeof parsed.afterPrayerOn === "boolean") setRemAfterPrayerOn(parsed.afterPrayerOn);
      }
      const savedDzProg = localStorage.getItem("manasik_dzikir_prog_today");
      if (savedDzProg) {
        const parsed = JSON.parse(savedDzProg) as {
          date: string;
          counts: Record<string, number>;
        };
        if (parsed.date === new Date().toDateString()) {
          setDzikirProgress(parsed.counts || {});
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Save reminder settings & check every 30s
  useEffect(() => {
    try {
      localStorage.setItem(
        "manasik_dzikir_reminders_v1",
        JSON.stringify({
          morningOn: remMorningOn,
          morningTime: remMorningTime,
          eveningOn: remEveningOn,
          eveningTime: remEveningTime,
          afterPrayerOn: remAfterPrayerOn,
        })
      );
    } catch {}
  }, [remMorningOn, remMorningTime, remEveningOn, remEveningTime, remAfterPrayerOn]);

  useEffect(() => {
    if (!remMorningOn && !remEveningOn) return;
    const firedSet = new Set<string>();
    const check = () => {
      const d = new Date();
      const hhmm = `${String(d.getHours()).padStart(2, "0")}:${String(
        d.getMinutes()
      ).padStart(2, "0")}`;
      const dayKey = d.toDateString();

      const trigger = (key: string, title: string, body: string) => {
        if (firedSet.has(`${dayKey}-${key}`)) return;
        firedSet.add(`${dayKey}-${key}`);
        setRemBanner(`${title} — ${body}`);
        if (
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
        ) {
          new Notification(title, { body, icon: "/icon.svg" });
        }
      };

      if (remMorningOn && hhmm === remMorningTime) {
        trigger(
          "pagi",
          "Pengingat Dzikir Pagi",
          "Waktunya membaca Dzikir Pagi untuk penjagaan diri & keberkahan hari ini."
        );
      }
      if (remEveningOn && hhmm === remEveningTime) {
        trigger(
          "petang",
          "Pengingat Dzikir Petang",
          "Waktunya membaca Dzikir Petang (ba'da Ashar) sebelum Maghrib."
        );
      }
    };
    check();
    const timer = setInterval(check, 30000);
    return () => clearInterval(timer);
  }, [remMorningOn, remMorningTime, remEveningOn, remEveningTime]);

  const requestNotifPermission = () => {
    if (
      typeof Notification !== "undefined" &&
      Notification.permission === "default"
    ) {
      void Notification.requestPermission();
    }
  };

  const tapDzikirItem = (id: string, maxRepeat: number) => {
    setDzikirProgress((prev) => {
      const nextVal = Math.min(maxRepeat, (prev[id] || 0) + 1);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(nextVal === maxRepeat ? [80, 40, 80] : 20);
      }
      const next = { ...prev, [id]: nextVal };
      try {
        localStorage.setItem(
          "manasik_dzikir_prog_today",
          JSON.stringify({ date: new Date().toDateString(), counts: next })
        );
      } catch {}
      return next;
    });
  };

  const resetDzikirMode = () => {
    const ids = visibleDzikirList.map((d) => d.id);
    setDzikirProgress((prev) => {
      const next = { ...prev };
      for (const id of ids) delete next[id];
      try {
        localStorage.setItem(
          "manasik_dzikir_prog_today",
          JSON.stringify({ date: new Date().toDateString(), counts: next })
        );
      } catch {}
      return next;
    });
  };

  const playBusPlaylistFrom = (startIdx: number) => {
    if (startIdx >= BUS_TRAVEL_PLAYLIST.length) {
      setPlaylistActiveIdx(null);
      setPlayingText("");
      return;
    }
    const track = BUS_TRAVEL_PLAYLIST[startIdx];
    setPlaylistActiveIdx(startIdx);
    setPlayingText(track.arabic);
    void playSpeech(track.arabic, "ar", {
      rate: audioRate,
      loop: false,
      onEnd: () => {
        setPlaylistActiveIdx((cur) => {
          if (cur === startIdx) {
            const nextIdx = startIdx + 1;
            if (nextIdx < BUS_TRAVEL_PLAYLIST.length) {
              setTimeout(() => playBusPlaylistFrom(nextIdx), 500);
              return nextIdx;
            }
            setPlayingText("");
            return null;
          }
          return cur;
        });
      },
    });
  };

  const visibleDzikirList =
    dzikirMode === "sholat"
      ? DZIKIR_SETELAH_SHOLAT
      : DZIKIR_PAGI_PETANG.filter(
          (d) => d.time === "pagi-petang" || d.time === dzikirMode
        );
  const doneDzikirCount = visibleDzikirList.filter(
    (d) => (dzikirProgress[d.id] || 0) >= d.repeat
  ).length;
  const activeJq =
    JAMAK_QASHAR_WIZARD.find((s) => s.id === jqScenarioId) ??
    JAMAK_QASHAR_WIZARD[0];

  const saveTitipan = (next: TitipanDoa[]) => {
    setTitipanList(next);
    try {
      localStorage.setItem("manasik_titipan_doa", JSON.stringify(next));
    } catch {}
  };

  const addTitipan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !prayerText.trim()) return;
    const item: TitipanDoa = {
      id: `doa-${Date.now()}`,
      senderName: senderName.trim(),
      senderPhone: senderPhone.trim() || undefined,
      prayerText: prayerText.trim(),
      targetPlace,
      done: false,
    };
    saveTitipan([item, ...titipanList]);
    setSenderName("");
    setSenderPhone("");
    setPrayerText("");
  };

  const tapTasbih = () => {
    setTasbihCount((prev) => {
      const next = prev + 1;
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(
          tasbihTarget > 0 && next % tasbihTarget === 0 ? [90, 50, 90] : 25
        );
      }
      try {
        localStorage.setItem("manasik_tasbih_count", String(next));
      } catch {}
      return next;
    });
  };

  const toggleJuz = (juz: number) => {
    setCompletedJuz((prev) => {
      const next = prev.includes(juz)
        ? prev.filter((x) => x !== juz)
        : [...prev, juz];
      try {
        localStorage.setItem("manasik_khatam_juz", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const answeredCount = Object.keys(answers).length;
  const correctCount = MANASIK_QUIZ.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="space-y-5">
      <HubSubNav group="ibadah" />
      <div>
        <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
          <HeartHandshake className="w-6 h-6 text-[#0b4f3a]" />
          Pusat Ibadah &amp; Spiritual Harian
        </h1>
        <p className="text-sm text-[#52635c]">
          Buku Titipan Doa, Tasbih &amp; Dzikir Pagi/Petang, Sholat Jenazah &amp;
          Pesawat, Raudhah + Khatam Qur&apos;an, dan Kuis Manasik.
        </p>
      </div>

      {/* Scrollable Mobile-Friendly Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar bg-white p-1.5 rounded-2xl border border-[#e5e0d5]">
        {[
          { id: "titipan", label: "Titipan Doa" },
          { id: "tasbih", label: "Dzikir Pagi/Petang & Sholat" },
          { id: "jenazah", label: "Jenazah & Jamak-Qashar" },
          { id: "raudhah", label: "Raudhah & Khatam" },
          { id: "kuis", label: "Kuis Manasik" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              setTab(
                item.id as
                  | "titipan"
                  | "tasbih"
                  | "jenazah"
                  | "raudhah"
                  | "kuis"
              )
            }
            className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              tab === item.id
                ? "bg-[#0b4f3a] text-white"
                : "text-[#52635c] hover:bg-[#faf8f3]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: BUKU TITIPAN DOA */}
      {tab === "titipan" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={addTitipan}
            className="lg:col-span-5 bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3.5 h-fit"
          >
            <div>
              <h2 className="font-bold text-base text-[#17231e]">
                Catat Titipan Doa Keluarga / Teman
              </h2>
              <p className="text-xs text-[#52635c] mt-0.5">
                Supaya tidak lupa saat sudah berdiri di depan Ka&apos;bah,
                Raudhah, atau Padang Arafah.
              </p>
            </div>

            <input
              type="text"
              required
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Nama Penitip (mis. Ibu Fatimah / Mas Andi)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
            />

            <input
              type="tel"
              value={senderPhone}
              onChange={(e) => setSenderPhone(e.target.value)}
              placeholder="No. WA Penitip (opsional, untuk kirim kabar selesai)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
            />

            <select
              value={targetPlace}
              onChange={(e) => setTargetPlace(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm font-semibold"
            >
              {TARGET_PLACES.map((pl) => (
                <option key={pl} value={pl}>
                  Tempat Mustajab: {pl}
                </option>
              ))}
            </select>

            <textarea
              rows={3}
              required
              value={prayerText}
              onChange={(e) => setPrayerText(e.target.value)}
              placeholder="Isi titipan doa (mis. mohon kesembuhan, kelancaran rezeki, jodoh sholeh/sholehah)..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e0d5] bg-[#faf8f3] text-sm"
            />

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Simpan Titipan Doa
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#17231e]">
                Daftar Titipan Doa ({titipanList.filter((t) => t.done).length}/
                {titipanList.length} sudah didoakan)
              </h3>
            </div>

            {titipanList.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#e5e0d5] p-8 text-center text-sm text-[#52635c]">
                Belum ada titipan doa yang dicatat. Tambahkan dari formulir di
                samping sebelum berangkat atau saat menerima pesan WA dari
                keluarga!
              </div>
            ) : (
              <div className="space-y-3">
                {titipanList.map((item) => {
                  const wa = (item.senderPhone || "").replace(/[^0-9]/g, "");
                  const waUrl = `https://wa.me/${wa}?text=${encodeURIComponent(
                    `Assalamu'alaikum ${item.senderName}, Alhamdulillah titipan doa Anda ("${item.prayerText}") sudah saya panjatkan di ${item.targetPlace}. Semoga Allah SWT mengabulkan. Aamiin.`
                  )}`;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-4 space-y-2.5 ${
                        item.done
                          ? "bg-emerald-50/70 border-emerald-300"
                          : "bg-white border-[#e5e0d5]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-base text-[#17231e]">
                            {item.senderName}
                          </p>
                          <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#f6ecd2] text-[#7a5811] mt-0.5">
                            {item.targetPlace}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            saveTitipan(
                              titipanList.filter((x) => x.id !== item.id)
                            )
                          }
                          className="p-1.5 text-[#52635c] hover:text-red-600 cursor-pointer"
                          aria-label="Hapus titipan doa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-sm text-[#17231e] leading-relaxed bg-[#faf8f3] p-3 rounded-xl border border-[#f0ece3]">
                        &ldquo;{item.prayerText}&rdquo;
                      </p>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            saveTitipan(
                              titipanList.map((x) =>
                                x.id === item.id ? { ...x, done: !x.done } : x
                              )
                            )
                          }
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                            item.done
                              ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                              : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5]"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {item.done
                            ? "Sudah Didoakan ✓"
                            : "Tandai Sudah Didoakan"}
                        </button>

                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Kabari via WA
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* TAB 2: DZIKIR PAGI/PETANG, DZIKIR BA'DA SHOLAT, PENGINGAT, TASBIH & PLAYLIST BUS */}
      {tab === "tasbih" ? (
        <div className="space-y-6">
          {/* Pengingat Dzikir Pagi, Petang & Ba'da Sholat */}
          <section className="bg-white rounded-3xl border border-[#e5e0d5] p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[#c89b3c]" />
                  Pengingat Dzikir Pagi, Petang &amp; Setelah Sholat
                </h2>
                <p className="text-xs text-[#52635c]">
                  Aktifkan pengingat otomatis agar tidak terlewat membaca dzikir
                  penjagaan diri di Tanah Suci maupun di rumah.
                </p>
              </div>
              {remAfterPrayerOn ? (
                <button
                  type="button"
                  onClick={() => {
                    requestNotifPermission();
                    setRemBanner(
                      "Pengingat 5 menit setelah salam aktif — siap membaca Dzikir Setelah Sholat!"
                    );
                    setTimeout(() => {
                      const msg =
                        "Waktunya Dzikir Setelah Sholat Fardhu (Istighfar, Tasbih 33x, Tahmid 33x, Takbir 33x & Ayat Kursi).";
                      setRemBanner(msg);
                      if (
                        typeof Notification !== "undefined" &&
                        Notification.permission === "granted"
                      ) {
                        new Notification("Dzikir Setelah Sholat", {
                          body: msg,
                          icon: "/icon.svg",
                        });
                      }
                    }, 5 * 60 * 1000);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[#0b4f3a] text-xs font-bold cursor-pointer"
                >
                  + Ingatkan 5 Menit Lagi (Usai Sholat)
                </button>
              ) : null}
            </div>

            {remBanner ? (
              <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 p-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2">
                <span>{remBanner}</span>
                <button
                  type="button"
                  onClick={() => setRemBanner("")}
                  className="underline font-bold cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-[#faf8f3] border border-[#e5e0d5] p-3.5 space-y-2">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-xs font-bold text-[#17231e]">
                    ☀️ Dzikir Pagi
                  </span>
                  <input
                    type="checkbox"
                    checked={remMorningOn}
                    onChange={(e) => {
                      setRemMorningOn(e.target.checked);
                      if (e.target.checked) requestNotifPermission();
                    }}
                    className="w-4 h-4 accent-[#0b4f3a]"
                  />
                </label>
                <input
                  type="time"
                  value={remMorningTime}
                  onChange={(e) => setRemMorningTime(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#e5e0d5] bg-white font-mono text-xs font-bold"
                />
              </div>

              <div className="rounded-2xl bg-[#faf8f3] border border-[#e5e0d5] p-3.5 space-y-2">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-xs font-bold text-[#17231e]">
                    🌇 Dzikir Petang
                  </span>
                  <input
                    type="checkbox"
                    checked={remEveningOn}
                    onChange={(e) => {
                      setRemEveningOn(e.target.checked);
                      if (e.target.checked) requestNotifPermission();
                    }}
                    className="w-4 h-4 accent-[#0b4f3a]"
                  />
                </label>
                <input
                  type="time"
                  value={remEveningTime}
                  onChange={(e) => setRemEveningTime(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#e5e0d5] bg-white font-mono text-xs font-bold"
                />
              </div>

              <div className="rounded-2xl bg-[#faf8f3] border border-[#e5e0d5] p-3.5 space-y-2">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-xs font-bold text-[#17231e]">
                    🕌 Ba&apos;da Sholat
                  </span>
                  <input
                    type="checkbox"
                    checked={remAfterPrayerOn}
                    onChange={(e) => {
                      setRemAfterPrayerOn(e.target.checked);
                      if (e.target.checked) requestNotifPermission();
                    }}
                    className="w-4 h-4 accent-[#0b4f3a]"
                  />
                </label>
                <p className="text-[11px] text-[#52635c]">
                  Aktifkan untuk tombol pengingat cepat 5 menit setelah salam.
                </p>
              </div>
            </div>
          </section>

          {/* Dzikir Pagi / Petang / Setelah Sholat Interactive Reader */}
          <section className="space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="inline-flex rounded-2xl bg-white border border-[#e5e0d5] p-1 self-start">
                {(
                  [
                    { id: "pagi", label: "☀️ Dzikir Pagi" },
                    { id: "petang", label: "🌇 Dzikir Petang" },
                    { id: "sholat", label: "🕌 Setelah Sholat" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setDzikirMode(m.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      dzikirMode === m.id
                        ? "bg-[#0b4f3a] text-white"
                        : "text-[#52635c] hover:bg-[#faf8f3]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-[#0b4f3a] mr-1">
                  Selesai: {doneDzikirCount}/{visibleDzikirList.length}
                </span>
                <div className="inline-flex rounded-xl bg-white border border-[#e5e0d5] p-0.5">
                  <button
                    type="button"
                    onClick={() => setAudioRate(1)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      audioRate === 1
                        ? "bg-[#0b4f3a] text-white"
                        : "text-[#52635c]"
                    }`}
                  >
                    1x
                  </button>
                  <button
                    type="button"
                    onClick={() => setAudioRate(0.75)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      audioRate === 0.75
                        ? "bg-[#0b4f3a] text-white"
                        : "text-[#52635c]"
                    }`}
                  >
                    Pelan 0.75x
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setAudioLoop((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    audioLoop
                      ? "bg-[#f6ecd2] text-[#7a5811] border-[#c89b3c]"
                      : "bg-white text-[#52635c] border-[#e5e0d5]"
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                  {audioLoop ? "Loop Aktif" : "Loop"}
                </button>
                <button
                  type="button"
                  onClick={resetDzikirMode}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-[#e5e0d5] text-xs font-bold text-[#52635c] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
                {playingText ? (
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      setPlayingText("");
                      setPlaylistActiveIdx(null);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold cursor-pointer"
                  >
                    <Square className="w-3 h-3 fill-current" /> Stop
                  </button>
                ) : null}
              </div>
            </div>

            <div className="space-y-3">
              {visibleDzikirList.map((dz) => {
                const isPlaying = playingText === dz.arabic;
                const currentCount = dzikirProgress[dz.id] || 0;
                const isDone = currentCount >= dz.repeat;
                return (
                  <div
                    key={dz.id}
                    className={`rounded-2xl border p-5 space-y-2.5 transition-colors ${
                      isDone
                        ? "bg-emerald-50/70 border-emerald-300"
                        : "bg-white border-[#e5e0d5]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-base text-[#17231e]">
                          {dz.title}
                        </h3>
                        <span className="text-xs font-bold text-[#8a6518]">
                          Target: {dz.repeat}x{" "}
                          {isDone ? "• Selesai ✓" : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => tapDzikirItem(dz.id, dz.repeat)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-mono font-extrabold border cursor-pointer ${
                            isDone
                              ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                              : "bg-[#f6ecd2] text-[#7a5811] border-[#c89b3c]"
                          }`}
                        >
                          {isDone
                            ? `✓ ${dz.repeat}/${dz.repeat}`
                            : `Ketuk ${currentCount}/${dz.repeat}`}
                        </button>
                        <button
                          type="button"
                          onClick={() => speakArabic(dz.arabic)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                            isPlaying
                              ? "bg-red-600 text-white"
                              : "bg-emerald-50 text-[#0b4f3a]"
                          }`}
                        >
                          {isPlaying ? (
                            <Square className="w-3.5 h-3.5 fill-current" />
                          ) : (
                            <Volume2 className="w-4 h-4" />
                          )}{" "}
                          {isPlaying ? "Stop" : "Audio"}
                        </button>
                      </div>
                    </div>
                    <p className="font-arabic text-2xl text-right bg-[#faf8f3] p-4 rounded-xl border border-[#f0ece3]">
                      {dz.arabic}
                    </p>
                    <p className="text-xs sm:text-sm italic text-[#0b4f3a]">
                      {dz.latin}
                    </p>
                    <p className="text-xs sm:text-sm text-[#52635c]">
                      {dz.translation}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Playlist Audio Perjalanan Bus (Putar Beruntun) */}
          <section className="bg-white rounded-3xl border border-[#e5e0d5] p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                  <Bus className="w-5 h-5 text-[#0b4f3a]" />
                  Playlist Audio Perjalanan Bus (Putar Beruntun)
                </h2>
                <p className="text-xs text-[#52635c]">
                  Cocok diputar otomatis di dalam bus Madinah↔Makkah atau saat
                  perjalanan ziarah.
                </p>
              </div>
              {playlistActiveIdx !== null ? (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setPlaylistActiveIdx(null);
                    setPlayingText("");
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Hentikan Playlist
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => playBusPlaylistFrom(0)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white text-xs font-bold cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Putar Semua Beruntun
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {BUS_TRAVEL_PLAYLIST.map((track, idx) => {
                const active = playlistActiveIdx === idx;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => playBusPlaylistFrom(idx)}
                    className={`text-left p-3.5 rounded-2xl border transition-colors cursor-pointer ${
                      active
                        ? "bg-emerald-50 border-[#0b4f3a]"
                        : "bg-[#faf8f3] border-[#e5e0d5] hover:border-[#0b4f3a]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs sm:text-sm text-[#17231e]">
                        {track.title}
                      </span>
                      <span className="text-[11px] font-bold text-[#0b4f3a] shrink-0">
                        {active ? "🔊 Diputar..." : "▶ Putar"}
                      </span>
                    </div>
                    <p className="text-[11px] italic text-[#52635c] mt-1 line-clamp-1">
                      {track.latin}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Tasbih Digital Bebas */}
          <div className="bg-white rounded-3xl border border-[#e5e0d5] p-6 flex flex-col items-center text-center space-y-4">
            <h2 className="font-bold text-base text-[#17231e]">
              Tasbih Digital Bebas
            </h2>
            <div className="flex flex-wrap justify-center gap-1.5">
              {[
                "Subhanallah (سُبْحَانَ اللهِ)",
                "Alhamdulillah (الْحَمْدُ لِلَّهِ)",
                "Allahu Akbar (اللهُ أَكْبَرُ)",
                "Astaghfirullah (أَسْتَغْفِرُ اللهَ)",
                "Shalawat Nabi ﷺ",
              ].map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setTasbihLabel(lbl)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    tasbihLabel === lbl
                      ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                      : "bg-[#faf8f3] text-[#52635c] border-[#e5e0d5]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[#52635c]">Target:</span>
              {([33, 100, 0] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTasbihTarget(t)}
                  className={`px-3 py-1 rounded-lg font-bold border cursor-pointer ${
                    tasbihTarget === t
                      ? "bg-[#c89b3c] text-white border-[#c89b3c]"
                      : "bg-[#faf8f3] border-[#e5e0d5] text-[#52635c]"
                  }`}
                >
                  {t === 0 ? "Bebas (∞)" : `${t}x`}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={tapTasbih}
              className="w-52 h-52 rounded-full haramain-pattern border-8 border-[#e5c774]/70 text-white shadow-lg flex flex-col items-center justify-center active:scale-95 transition-transform cursor-pointer"
            >
              <span className="text-5xl font-extrabold font-mono">
                {tasbihCount}
              </span>
              {tasbihTarget > 0 ? (
                <span className="text-xs text-[#e5c774] font-semibold mt-1">
                  Target {tasbihTarget}x (Putaran{" "}
                  {Math.floor(tasbihCount / tasbihTarget) + 1})
                </span>
              ) : null}
              <span className="text-xs text-emerald-100 mt-2">
                Ketuk untuk Berdzikir
              </span>
            </button>

            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-[#0b4f3a]">
                {tasbihLabel}
              </span>
              <button
                type="button"
                onClick={() => {
                  setTasbihCount(0);
                  try {
                    localStorage.setItem("manasik_tasbih_count", "0");
                  } catch {}
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 3: SHOLAT JENAZAH HARAMAIN & SHOLAT DI PESAWAT */}
      {tab === "jenazah" ? (
        <div className="space-y-6">
          <section className="space-y-3">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs sm:text-sm text-amber-950">
              <strong>Penting di Masjidil Haram &amp; Masjid Nabawi:</strong>{" "}
              Hampir setiap selesai sholat fardhu akan ada panggilan{" "}
              <em>&ldquo;Ash-shalaatu &apos;alal amwaat yarhamukumullaah&rdquo;</em>{" "}
              untuk Sholat Jenazah (4 takbir tanpa rukuk &amp; sujud). Gunakan
              kartu cepat di bawah ini!
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SHOLAT_JENAZAH_STEPS.map((st) => (
                <div
                  key={st.takbir}
                  className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-[#0b4f3a] text-white text-xs font-bold">
                      {st.takbir}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakArabic(st.arabic)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#0b4f3a] cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" /> Audio
                    </button>
                  </div>
                  <h3 className="font-bold text-base text-[#17231e]">
                    {st.title}
                  </h3>
                  <p className="font-arabic text-2xl text-right bg-[#faf8f3] p-3.5 rounded-xl">
                    {st.arabic}
                  </p>
                  <p className="text-xs italic text-[#0b4f3a] font-medium">
                    {st.latin}
                  </p>
                  <p className="text-xs text-[#52635c]">{st.note}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Wizard Interaktif Sholat Jamak & Qashar */}
          <section className="bg-white rounded-3xl border border-[#e5e0d5] p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#17231e] flex items-center gap-2">
                <Plane className="w-5 h-5 text-[#0b4f3a]" />
                Wizard Interaktif Sholat Jamak &amp; Qashar
              </h2>
              <p className="text-xs sm:text-sm text-[#52635c]">
                Pilih kondisi perjalanan Anda saat ini untuk langsung melihat
                ketentuan rakaat &amp; tata caranya:
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {JAMAK_QASHAR_WIZARD.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setJqScenarioId(sc.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    activeJq.id === sc.id
                      ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                      : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5]"
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-2">
              <p className="font-extrabold text-sm sm:text-base text-[#0b4f3a]">
                {activeJq.ruling}
              </p>
              <p className="text-xs font-bold text-[#7a5811] bg-[#f6ecd2] px-3 py-1.5 rounded-lg inline-block">
                {activeJq.rakaatSummary}
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-[#17231e] pt-1">
                {activeJq.howTo.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#17231e] flex items-center gap-2">
              <Plane className="w-5 h-5 text-[#0b4f3a]" />
              Panduan Sholat Jamak, Qashar &amp; Tayamum di Pesawat
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {MUSAFIR_AIRPLANE_GUIDE.map((sec) => (
                <div
                  key={sec.title}
                  className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-2.5"
                >
                  <h3 className="font-bold text-base text-[#0b4f3a]">
                    {sec.title}
                  </h3>
                  <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-sm text-[#17231e]">
                    {sec.points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 4: RAUDHAH, BAQI' & TRACKER KHATAM AL-QUR'AN */}
      {tab === "raudhah" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
              <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#c89b3c]" />
                Panduan &amp; Persiapan Masuk Raudhah
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-[#17231e]">
                {RAUDHAH_BAQI_GUIDE.raudhahTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base text-[#17231e]">
                  Salam Ziarah Pemakaman Al-Baqi&apos;
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    speakArabic(RAUDHAH_BAQI_GUIDE.baqiGreeting.arabic)
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-[#0b4f3a] text-xs font-bold cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" /> Audio
                </button>
              </div>
              <p className="font-arabic text-2xl text-right bg-[#faf8f3] p-3.5 rounded-xl">
                {RAUDHAH_BAQI_GUIDE.baqiGreeting.arabic}
              </p>
              <p className="text-xs italic text-[#0b4f3a]">
                {RAUDHAH_BAQI_GUIDE.baqiGreeting.latin}
              </p>
              <p className="text-xs text-[#52635c]">
                &ldquo;{RAUDHAH_BAQI_GUIDE.baqiGreeting.meaning}&rdquo;
              </p>
            </div>
          </div>

          {/* Khatam Al-Quran 30 Juz Tracker */}
          <div className="bg-white rounded-3xl border border-[#e5e0d5] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="font-bold text-lg text-[#17231e] flex items-center gap-2">
                  <BookOpenCheck className="w-5 h-5 text-[#0b4f3a]" />
                  Tracker Khatam Al-Qur&apos;an di Tanah Suci
                </h2>
                <p className="text-xs sm:text-sm text-[#52635c]">
                  Durasi perjalanan Anda: <strong>{tripDays} hari</strong> →
                  target ± <strong>{(30 / tripDays).toFixed(1)} Juz/hari</strong>{" "}
                  ({completedJuz.length}/30 Juz selesai).
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-[#52635c]">Durasi:</span>
                {[9, 12, 15, 40].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setTripDays(d)}
                    className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                      tripDays === d
                        ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                        : "bg-[#faf8f3] border-[#e5e0d5] text-[#52635c]"
                    }`}
                  >
                    {d}h
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-2">
              {Array.from({ length: 30 }, (_, i) => i + 1).map((juz) => {
                const done = completedJuz.includes(juz);
                return (
                  <button
                    key={juz}
                    type="button"
                    onClick={() => toggleJuz(juz)}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      done
                        ? "bg-[#0b4f3a] text-white border-[#0b4f3a]"
                        : "bg-[#faf8f3] text-[#17231e] border-[#e5e0d5] hover:border-[#0b4f3a]"
                    }`}
                  >
                    Juz {juz}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 5: KUIS LATIHAN MANASIK */}
      {tab === "kuis" ? (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#e5e0d5] p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#f6ecd2] text-[#7a5811] flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-bold text-base text-[#17231e]">
                  Kuis Latihan Manasik Pra-Keberangkatan
                </h2>
                <p className="text-xs text-[#52635c]">
                  Skor Anda: <strong>{correctCount}</strong> benar dari{" "}
                  <strong>{answeredCount}</strong> dijawab (total{" "}
                  {MANASIK_QUIZ.length} soal).
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#faf8f3] border border-[#e5e0d5] text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Ulangi Kuis
            </button>
          </div>

          <div className="space-y-4">
            {MANASIK_QUIZ.map((q, idx) => {
              const chosen = answers[q.id];
              const hasAnswered = chosen !== undefined;
              return (
                <div
                  key={q.id}
                  className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3"
                >
                  <h3 className="font-bold text-sm sm:text-base text-[#17231e]">
                    {idx + 1}. {q.question}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = optIdx === q.correctIndex;
                      const isChosen = chosen === optIdx;
                      let cls =
                        "bg-[#faf8f3] border-[#e5e0d5] text-[#17231e] hover:border-[#0b4f3a]";
                      if (hasAnswered) {
                        if (isCorrect) {
                          cls =
                            "bg-emerald-50 border-emerald-400 text-emerald-950 font-bold";
                        } else if (isChosen) {
                          cls = "bg-red-50 border-red-300 text-red-900";
                        }
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {hasAnswered ? (
                    <p className="text-xs text-[#52635c] bg-[#faf8f3] border border-[#f0ece3] p-3 rounded-xl">
                      <strong>Pembahasan:</strong> {q.explanation}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function IbadahPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-[#52635c]">
          Memuat pusat ibadah...
        </div>
      }
    >
      <IbadahContent />
    </Suspense>
  );
}
