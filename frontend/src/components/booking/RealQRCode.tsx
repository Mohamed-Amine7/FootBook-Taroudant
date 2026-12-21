"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

interface RealQRCodeProps {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
  className?: string;
}

export function RealQRCode({
  value,
  size = 88,
  darkColor = "#0B1F14",
  lightColor = "#F4F1E8",
  className,
}: RealQRCodeProps) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value || "TAROUFOOT", {
      width: size * 2,
      margin: 1,
      errorCorrectionLevel: "M",
      color: {
        dark: darkColor,
        light: lightColor,
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [value, size, darkColor, lightColor]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size, backgroundColor: lightColor }}
        className={className}
        aria-label="Génération du QR Code"
      />
    );
  }

  return (
    <img
      src={dataUrl}
      width={size}
      height={size}
      alt="QR Code du ticket"
      className={className}
      style={{ imageRendering: "pixelated" }}
    />
  );
}
