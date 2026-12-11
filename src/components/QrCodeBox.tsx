"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrCodeBoxProps {
  value: string;
  size?: number;
  label?: string;
}

export default function QrCodeBox({
  value,
  size = 200,
  label,
}: QrCodeBoxProps) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    if (!value) {
      setDataUrl("");
      return;
    }
    QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      color: {
        dark: "#0b4f3a",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-2xl bg-[#f0ece3] animate-pulse mx-auto"
      />
    );
  }

  return (
    <div className="inline-flex flex-col items-center gap-2 bg-white p-3 rounded-2xl border border-[#e5e0d5]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={dataUrl}
        alt={label || "QR Code"}
        width={size}
        height={size}
        className="rounded-lg"
      />
      {label ? (
        <span className="text-[11px] font-semibold text-[#52635c] text-center max-w-[220px]">
          {label}
        </span>
      ) : null}
    </div>
  );
}
