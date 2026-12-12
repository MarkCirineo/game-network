// ============================================================
// ArcadeKit — ads.txt
// Declares Google as an authorized seller of this site's ad
// inventory. Built from NEXT_PUBLIC_ADSENSE_ID (ca-pub-…), so it
// appears as soon as the publisher ID is set. f08c47fec0942fa0 is
// Google's fixed certification authority ID.
// ============================================================

import { ADSENSE_ID } from "@/lib/ads";

export const dynamic = "force-static";

export function GET() {
  const publisher = ADSENSE_ID.replace(/^ca-/, "");
  if (!publisher) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(`google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
