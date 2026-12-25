"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { MeetingPoint, PilgrimLocation } from "@/types/tracking";

interface AdminTrackingMapProps {
  pilgrims: PilgrimLocation[];
  meetingPoint: MeetingPoint | null;
  selectedPilgrimId: string | null;
  onSelectPilgrim: (id: string) => void;
  unreadByPilgrimId?: Record<string, number>;
  onOpenChat?: (id: string) => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function createPinIcon(
  kind: "sos" | "assistance" | "normal" | "found" | "meeting",
  label: string
) {
  const color =
    kind === "sos"
      ? "#dc2626"
      : kind === "assistance"
        ? "#ea580c"
        : kind === "meeting"
          ? "#1d4ed8"
          : kind === "found"
            ? "#d97706"
            : "#0b4f3a";

  const pulse =
    kind === "sos" || kind === "assistance"
      ? `<span style="position:absolute;inset:-6px;border-radius:9999px;background:${
          kind === "sos" ? "rgba(220,38,38,0.35)" : "rgba(234,88,12,0.35)"
        };animation:sos-pulse 1.6s infinite;"></span>`
      : "";

  const shortTag = escapeHtml(label.slice(0, 14));
  const prefix =
    kind === "sos"
      ? "SOS • "
      : kind === "assistance"
        ? "BANTU • "
        : kind === "meeting"
          ? "★ "
          : "";

  return L.divIcon({
    className: "manasik-map-pin",
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-85%);">
        <div style="background:${color};color:#fff;font-size:11px;font-weight:700;padding:3px 8px;border-radius:9999px;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,0.28);border:2px solid #fff;margin-bottom:4px;">
          ${prefix}${shortTag}
        </div>
        <div style="position:relative;width:16px;height:16px;">
          ${pulse}
          <div style="position:relative;width:16px;height:16px;border-radius:9999px;background:${color};border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>
        </div>
      </div>
    `,
    iconSize: [24, 36],
    iconAnchor: [0, 0],
  });
}

export default function AdminTrackingMap({
  pilgrims,
  meetingPoint,
  selectedPilgrimId,
  onSelectPilgrim,
  unreadByPilgrimId,
  onOpenChat,
}: AdminTrackingMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const hasFittedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [21.4225, 39.8262], // Masjidil Haram
      zoom: 16,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const bounds: L.LatLngExpression[] = [];

    if (meetingPoint) {
      bounds.push([meetingPoint.lat, meetingPoint.lng]);
      const mpMarker = L.marker([meetingPoint.lat, meetingPoint.lng], {
        icon: createPinIcon("meeting", "Titik Kumpul"),
      });
      mpMarker.bindPopup(`
        <div style="min-width:210px;font-family:sans-serif;line-height:1.4;">
          <div style="font-weight:700;color:#1d4ed8;margin-bottom:4px;">★ ${escapeHtml(meetingPoint.title)}</div>
          <div style="font-size:12px;"><strong>Gedung:</strong> ${escapeHtml(meetingPoint.building)}</div>
          <div style="font-size:12px;"><strong>Lantai:</strong> ${escapeHtml(meetingPoint.floor)}</div>
          <div style="font-size:12px;"><strong>Patokan:</strong> ${escapeHtml(meetingPoint.gateOrLandmark)}</div>
          <div style="font-size:11px;color:#555;margin-top:4px;">${escapeHtml(meetingPoint.description)}</div>
        </div>
      `);
      mpMarker.addTo(group);
    }

    for (const p of pilgrims) {
      if (p.lat === null || p.lng === null) continue;
      bounds.push([p.lat, p.lng]);
      const marker = L.marker([p.lat, p.lng], {
        icon: createPinIcon(p.status, p.name),
        zIndexOffset: p.status === "sos" ? 1000 : 100,
      });

      const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
      const statusBadge =
        p.status === "sos"
          ? `<span style="background:#fee2e2;color:#b91c1c;font-weight:700;padding:2px 6px;border-radius:6px;font-size:11px;">SOS / TERSESAT</span>`
          : p.status === "assistance"
            ? `<span style="background:#ffedd5;color:#c2410c;font-weight:700;padding:2px 6px;border-radius:6px;font-size:11px;">BUTUH KURSI RODA</span>`
            : `<span style="background:#d1fae5;color:#065f46;font-weight:700;padding:2px 6px;border-radius:6px;font-size:11px;">${
                p.status === "found" ? "DITEMUKAN" : "AMAN"
              }</span>`;

      const sourceWarning =
        p.locationSource && p.locationSource !== "gps"
          ? `<div style="background:#fef3c7;color:#92400e;border:1px solid #fcd34d;font-size:11px;font-weight:700;padding:3px 6px;border-radius:6px;margin-bottom:5px;">⚠️ GPS Nonaktif / Perkiraan ${
              p.locationSource === "ip" ? "IP" : "Manual"
            }</div>`
          : "";

      const unreadCount = unreadByPilgrimId?.[p.id] ?? 0;
      const unreadBadge =
        unreadCount > 0
          ? `<div style="background:#dc2626;color:#fff;font-size:11px;font-weight:700;padding:2px 7px;border-radius:9999px;display:inline-block;margin-bottom:5px;">💬 ${unreadCount} pesan baru</div>`
          : "";

      marker.bindPopup(`
        <div style="min-width:230px;font-family:sans-serif;line-height:1.45;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;">
            <strong style="font-size:14px;">${escapeHtml(p.name)}</strong>
            ${statusBadge}
          </div>
          ${unreadBadge}
          ${sourceWarning}
          <div style="font-size:12px;"><strong>Gedung:</strong> ${escapeHtml(p.building)}</div>
          <div style="font-size:12px;color:#0b4f3a;"><strong>Lantai:</strong> ${escapeHtml(p.floor)}</div>
          ${p.gateOrLandmark ? `<div style="font-size:12px;"><strong>Pintu/Patokan:</strong> ${escapeHtml(p.gateOrLandmark)}</div>` : ""}
          ${p.altitude != null ? `<div style="font-size:11px;color:#555;">Elevasi GPS: ${Math.round(p.altitude)} m mdpl ${p.accuracy ? `(±${Math.round(p.accuracy)}m)` : ""}</div>` : ""}
          ${p.note ? `<div style="font-size:11px;color:#333;margin-top:4px;background:#faf8f3;padding:5px;border-radius:6px;">"${escapeHtml(p.note)}"</div>` : ""}
          <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;">
            <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#0b4f3a;color:#fff;text-decoration:none;font-size:11px;font-weight:700;padding:5px 10px;border-radius:8px;">Rute Maps →</a>
            <button type="button" data-chat-pilgrim-id="${escapeHtml(p.id)}" style="display:inline-block;background:#c89b3c;color:#17231e;border:none;font-size:11px;font-weight:700;padding:5px 10px;border-radius:8px;cursor:pointer;">💬 Chat Jamaah</button>
          </div>
        </div>
      `);

      marker.on("popupopen", (ev) => {
        const el = ev.popup.getElement();
        const btn = el?.querySelector<HTMLButtonElement>("[data-chat-pilgrim-id]");
        if (btn && onOpenChat) {
          btn.onclick = () => onOpenChat(p.id);
        }
      });

      marker.on("click", () => onSelectPilgrim(p.id));
      marker.addTo(group);

      if (selectedPilgrimId === p.id) {
        map.flyTo([p.lat, p.lng], 18, { duration: 0.8 });
        marker.openPopup();
      }

      // Draw dashed GPS breadcrumb trail for SOS/assistance or selected pilgrim
      if (
        p.trail &&
        p.trail.length >= 2 &&
        (selectedPilgrimId === p.id || p.status === "sos" || p.status === "assistance")
      ) {
        const latlngs = p.trail.map((pt) => [pt.lat, pt.lng] as L.LatLngExpression);
        L.polyline(latlngs, {
          color: p.status === "sos" ? "#dc2626" : p.status === "assistance" ? "#ea580c" : "#0b4f3a",
          weight: 4,
          opacity: 0.8,
          dashArray: "7 7",
        }).addTo(group);
      }
    }

    if (!hasFittedRef.current && bounds.length > 0 && !selectedPilgrimId) {
      map.fitBounds(bounds as L.LatLngBoundsExpression, {
        padding: [40, 40],
        maxZoom: 17,
      });
      hasFittedRef.current = true;
    }
  }, [pilgrims, meetingPoint, selectedPilgrimId, onSelectPilgrim, unreadByPilgrimId, onOpenChat]);

  return (
    <div
      ref={containerRef}
      className="w-full h-[380px] sm:h-[440px] rounded-2xl overflow-hidden border border-[#e5e0d5]"
    />
  );
}
