"use client";

// ============================================================
// ArcadeKit — Buy Pack Button
// Asks the site for a Stripe checkout and sends the player there.
// The price shown is only a label: the server works out the real
// one from what the account already owns.
// AutoCheckout does the same on arrival, for links that mean "buy
// this now" (?buy=<pack>, e.g. the unlock button after a free game).
// ============================================================

import { useEffect, useRef, useState } from "react";
import { Loader2, ShoppingBag } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

/** Start a Stripe checkout and go there; resolves with an error message if it can't */
async function startCheckout(item: string, source: string): Promise<string> {
  trackEvent("pack-checkout-start", { item, source });
  try {
    const res = await fetch("/api/packs/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item }),
    });
    const data: { url?: string; error?: string } = await res.json();
    if (!data.url) return data.error ?? "Couldn't start checkout.";
    window.location.assign(data.url);
    return "";
  } catch {
    return "Couldn't start checkout.";
  }
}

interface BuyButtonProps {
  /** Pack id, or "bundle" */
  item: string;
  label: string;
}

export function BuyButton({ item, label }: BuyButtonProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setBusy(true);
    setError(null);
    const failed = await startCheckout(item, "packs-page");
    if (failed) {
      setError(failed);
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-amber px-6 text-base font-semibold text-black transition-colors hover:bg-amber/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingBag className="h-4 w-4" />}
        {label}
      </button>
      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}

/**
 * Goes straight to checkout for `item` as soon as the page loads.
 * Drops ?buy= from the address first, so coming back from Stripe
 * (Back, or its cancel link) lands on the plain page, not a loop.
 */
export function AutoCheckout({ item, name, source }: { item: string; name: string; source: string }) {
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const url = new URL(window.location.href);
    url.searchParams.delete("buy");
    url.searchParams.delete("from");
    window.history.replaceState(window.history.state, "", url);
    startCheckout(item, source).then((failed) => {
      if (failed) setError(failed);
    });
  }, [item, source]);

  return (
    <div className="mt-5 flex items-center gap-3 rounded-xl bg-amber/10 p-4 text-sm">
      {error ? (
        <p className="text-red-400">{error} You can try again with the {name} Buy button below.</p>
      ) : (
        <>
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-amber" />
          <p className="text-text-primary">Taking you to checkout for {name}…</p>
        </>
      )}
    </div>
  );
}
