"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Compass,
  DoorOpen,
  ExternalLink,
  LocateFixed,
  MapPin,
  Megaphone,
  RefreshCw,
} from "lucide-react";
import { useAutoLocation } from "@/lib/useAutoLocation";
import { formatDistance, haversineDistanceMeters } from "@/lib/geo";
import type { MeetingPoint } from "@/types/tracking";
import type { GroupAnnouncement } from "@/lib/announcements-store";

export default function TitikKumpulPage() {
  const { location, refreshGps } = useAutoLocation();
  const [meetingPoint, setMeetingPoint] = useState<MeetingPoint | null>(null);
  const [announcements, setAnnouncements] = useState<GroupAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const [meetRes, annRes] = await Promise.all([
        fetch("/api/tracking/meeting", { cache: "no-store" }),
        fetch("/api/announcements", { cache: "no-store" }),
      ]);
      if (meetRes.ok) {
        const meetData = await meetRes.json();
        if (meetData?.meetingPoint) setMeetingPoint(meetData.meetingPoint);
      }
      if (annRes.ok) {
        const annData = await annRes.json();
        if (annData?.announcements) setAnnouncements(annData.announcements);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
      if (manual) setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadData(false);
  }, []);

  const distanceMeters =
    meetingPoint &&
    Number.isFinite(location.lat) &&
    Number.isFinite(location.lng)
      ? haversineDistanceMeters(
          location.lat,
          location.lng,
          meetingPoint.lat,
          meetingPoint.lng
        )
      : null;

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17231e] flex items-center gap-2">
            <MapPin className="w-6 h-6 text-[#0b4f3a]" />
            Titik Kumpul Rombongan
          </h1>
          <p className="text-xs sm:text-sm text-[#52635c]">
            Lokasi pertemuan utama &amp; pengumuman pembimbing agar jamaah mudah
            berkumpul kembali setelah ibadah.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            refreshGps();
            void loadData(true);
          }}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#e5e0d5] hover:border-[#0b4f3a] text-xs font-bold text-[#0b4f3a] cursor-pointer disabled:opacity-60"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
          />
          <span>Segarkan Info</span>
        </button>
      </div>

      {/* Main Meeting Point Card */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-[#e5e0d5] p-6 text-sm text-[#52635c]">
          Memuat info titik kumpul rombongan...
        </div>
      ) : meetingPoint ? (
        <section className="bg-white rounded-3xl border-2 border-[#0b4f3a]/25 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#0b4f3a] text-xs font-bold uppercase">
              <MapPin className="w-3.5 h-3.5" />
              Kode Rombongan: {meetingPoint.groupCode}
            </span>

            {distanceMeters !== null ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold">
                <LocateFixed className="w-3.5 h-3.5" />±{" "}
                {formatDistance(distanceMeters)} dari posisi Anda
              </span>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-extrabold text-[#17231e] leading-snug">
              {meetingPoint.title}
            </h2>
            <p className="text-sm font-semibold text-[#0b4f3a]">
              Patokan / Pintu: {meetingPoint.gateOrLandmark}
            </p>
            <p className="text-xs sm:text-sm text-[#52635c]">
              {meetingPoint.building} • {meetingPoint.floor}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${meetingPoint.lat},${meetingPoint.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#0b4f3a] hover:bg-[#0f6b4e] text-white font-bold text-sm transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Arahkan via Google Maps</span>
            </a>

            <Link
              href="/destinasi"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-2xl bg-[#faf8f3] border border-[#e5e0d5] hover:border-[#0b4f3a] text-xs font-bold text-[#17231e]"
            >
              <DoorOpen className="w-4 h-4 text-[#0b4f3a]" />
              <span>Direktori Pintu Haramain</span>
            </Link>
          </div>

          <p className="text-[11px] text-[#52635c]">
            Posisi terdeteksi saat ini: {location.name} (
            {location.lat.toFixed(4)}, {location.lng.toFixed(4)})
          </p>
        </section>
      ) : (
        <section className="bg-white rounded-3xl border border-[#e5e0d5] p-6 text-sm text-[#52635c]">
          Belum ada titik kumpul aktif yang diatur pembimbing saat ini.
        </section>
      )}

      {/* Group Announcements */}
      <section className="bg-white rounded-2xl border border-[#e5e0d5] p-5 space-y-3">
        <h2 className="font-bold text-base text-[#17231e] flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-[#c89b3c]" />
          Pengumuman &amp; Jadwal Kumpul Rombongan
        </h2>

        {announcements.length === 0 ? (
          <p className="text-xs sm:text-sm text-[#52635c]">
            Belum ada pengumuman terbaru dari Muthawwif / pembimbing.
          </p>
        ) : (
          <div className="space-y-2.5">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className={`rounded-xl p-3.5 border space-y-1 ${
                  ann.priority === "penting"
                    ? "bg-amber-50/80 border-amber-300"
                    : "bg-[#faf8f3] border-[#e5e0d5]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#17231e]">
                    {ann.title}
                  </span>
                  {ann.scheduleTime ? (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#e5e0d5] text-[#0b4f3a] shrink-0">
                      {ann.scheduleTime}
                    </span>
                  ) : null}
                </div>
                <p className="text-xs sm:text-sm text-[#52635c] leading-relaxed">
                  {ann.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Helpful Navigation & Optional Emergency Link */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          href="/tools?tab=pintu"
          className="bg-white rounded-2xl border border-[#e5e0d5] hover:border-[#0b4f3a] p-4 flex items-center gap-3"
        >
          <Compass className="w-5 h-5 text-[#0b4f3a] shrink-0" />
          <div>
            <p className="font-bold text-sm text-[#17231e]">
              Catatan Pintu &amp; Bus Saya
            </p>
            <p className="text-xs text-[#52635c]">
              Cek foto pintu masuk &amp; nomor kamar hotel Anda.
            </p>
          </div>
        </Link>

        <Link
          href="/lacak"
          className="bg-red-50/70 rounded-2xl border border-red-200 hover:border-red-400 p-4 flex items-center gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
          <div>
            <p className="font-bold text-sm text-red-900">
              Terpisah &amp; Butuh Bantuan?
            </p>
            <p className="text-xs text-red-700">
              Buka halaman SOS Jamaah untuk kirim lokasi darurat.
            </p>
          </div>
        </Link>
      </section>
    </div>
  );
}
