import React, { useState } from "react";
import manifest from "./stockLogoManifest.json";

const customLogos = new Set((import.meta.env.VITE_PAPER_LOGO_KEYS || "")
  .split(",").map((key) => key.trim()).filter((key) => /^[A-Z]{2}:[A-Z]{2,3}:[A-Z0-9.-]{1,15}$/.test(key)));

export default function StockMark({ instrument }) {
  const { id, logoKey, symbol } = instrument;
  const key = logoKey || id;
  const file = Object.hasOwn(manifest, key) ? manifest[key]
    : customLogos.has(key) ? key.replaceAll(":", "_") : null;
  const src = file ? `${import.meta.env.BASE_URL}stock-logos/${file}.png` : null;
  return <StockMarkImage key={src || "ticker"} src={src} symbol={symbol} />;
}

function StockMarkImage({ src, symbol }) {
  const [missing, setMissing] = useState(false);
  const displayImage = src && !missing;
  return (
    <span className={displayImage ? "paper-stock-mark paper-stock-mark-image" : "paper-stock-mark"} aria-hidden="true">
      {displayImage
        ? <img src={src} alt="" loading="lazy" decoding="async" onError={() => setMissing(true)} />
        : <span className="paper-stock-mark-symbol">{symbol || "—"}</span>}
    </span>
  );
}
