import React, { useEffect, useRef, useState } from "react";
import manifest from "./stockLogoManifest.json";
import { requestStockLogo } from "./stockLogoRequests";

const customLogos = new Set((import.meta.env.VITE_PAPER_LOGO_KEYS || "")
  .split(",").map((key) => key.trim()).filter((key) => /^[A-Z]{2}:[A-Z]{2,3}:[A-Z0-9.-]{1,15}$/.test(key)));

export default function StockMark({ instrument }) {
  const { id, logoKey, symbol } = instrument;
  const key = logoKey || id;
  const file = Object.hasOwn(manifest, key) ? manifest[key]
    : customLogos.has(key) ? key.replaceAll(":", "_") : null;
  const src = file ? `${import.meta.env.BASE_URL}stock-logos/${file}.png` : null;
  return <StockMarkImage key={id || key} id={id} bundledSrc={src} symbol={symbol} />;
}

function StockMarkImage({ id, bundledSrc, symbol }) {
  const mark = useRef(null);
  const [visible, setVisible] = useState(false);
  const [brokenSrc, setBrokenSrc] = useState(null);
  const [remoteSrc, setRemoteSrc] = useState(null);
  const bundled = bundledSrc && bundledSrc !== brokenSrc;

  useEffect(() => {
    if (!id || bundled || visible || !mark.current) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisible(true);
    });
    observer.observe(mark.current);
    return () => observer.disconnect();
  }, [id, bundled, visible]);

  useEffect(() => {
    if (!id || bundled || !visible) return;
    let listening = true;
    let localUrl;
    requestStockLogo(id).then((image) => {
      if (!image || !listening) return;
      localUrl = URL.createObjectURL(image);
      setRemoteSrc(localUrl);
    });
    return () => {
      listening = false;
      if (localUrl) URL.revokeObjectURL(localUrl);
    };
  }, [id, bundled, visible]);

  const src = bundled ? bundledSrc : remoteSrc;
  const displayImage = src && src !== brokenSrc;
  return (
    <span ref={mark} className={displayImage ? "paper-stock-mark paper-stock-mark-image" : "paper-stock-mark"} aria-hidden="true">
      {displayImage
        ? <img src={src} alt="" loading="lazy" decoding="async" onError={() => setBrokenSrc(src)} />
        : <span className="paper-stock-mark-symbol">{symbol || "—"}</span>}
    </span>
  );
}
