// ============================================================
// ArcadeKit — AdSense Ad Slot
// Renders the AdSense unit for a named placement (see lib/ads).
// Renders nothing in production until both the publisher ID and
// that placement's unit ID are set; shows a labelled placeholder
// in development so placements can be checked by eye.
// Never place one inside active gameplay.
// ============================================================

"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { ADSENSE_ID, AD_SLOTS, type AdPlacement } from "@/lib/ads";

type AdFormat = "auto" | "rectangle" | "horizontal" | "vertical";

interface AdSlotProps {
  placement: AdPlacement;
  /** Ad layout format — controls sizing and AdSense data-ad-format */
  format?: AdFormat;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle: Record<string, unknown>[];
  }
}

const FORMAT_MIN_HEIGHTS: Record<AdFormat, string> = {
  rectangle: "min-h-[250px]",
  horizontal: "min-h-[90px]",
  vertical: "min-h-[600px]",
  auto: "min-h-[100px]",
};

export function AdSlot({ placement, format = "auto", className }: AdSlotProps) {
  const slot = AD_SLOTS[placement];
  const live = Boolean(ADSENSE_ID && slot);
  const pushed = useRef(false);

  useEffect(() => {
    // Only push once per mount, and only for a configured unit
    if (!live || pushed.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch {
      // AdSense script may not have loaded yet (or is blocked)
    }
  }, [live]);

  const minHeight = FORMAT_MIN_HEIGHTS[format];

  if (!live) {
    if (process.env.NODE_ENV !== "development") return null;
    return (
      <div
        className={cn(
          "flex w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/10 bg-white/5",
          minHeight,
          className
        )}
      >
        <span className="text-xs font-medium text-text-muted">
          Ad: {placement}
        </span>
        <span className="text-[10px] text-text-muted/60">
          {slot ? format : "no unit ID yet"}
        </span>
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      <p className="mb-1 text-center text-[10px] uppercase tracking-wider text-text-muted/60">
        Advertisement
      </p>
      <ins
        className={cn("adsbygoogle block", minHeight)}
        style={{ display: "block" }}
        data-ad-client={ADSENSE_ID}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
