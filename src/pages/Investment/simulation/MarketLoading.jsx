import React from "react";
import "./MarketLoading.css";

const rowSlots = [0, 1, 2, 3, 4];

export default function MarketLoading({ label, variant }) {
  return (
    <div role="status" className="paper-market-loading isol-skeleton">
      <span className="paper-market-loading-label">{label}</span>
      {variant === "list" ? (
        <div className="paper-market-loading-list" aria-hidden="true">
          {rowSlots.map((slot) => (
            <div className="paper-market-loading-row" key={slot}>
              <div className="isol-skeleton-line paper-market-loading-icon" />
              <div className="paper-market-loading-copy"><div className="isol-skeleton-line" /><div className="isol-skeleton-line" /></div>
            </div>
          ))}
        </div>
      ) : (
        <div className={`paper-market-loading-${variant || "chart"}`} aria-hidden="true">
          <div className="paper-market-loading-copy"><div className="isol-skeleton-line" /><div className="isol-skeleton-line" /></div>
          {variant !== "quote" && <div className="isol-skeleton-line paper-market-loading-surface" />}
        </div>
      )}
    </div>
  );
}
