// ============================================================
// ArcadeKit — Tools layout
// One content ad under every tool page (and the tools hub).
// ============================================================

import { AdSlot } from "@/components/ads/AdSlot";

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <div className="mx-auto w-full max-w-3xl px-4 pb-12">
        <AdSlot placement="content" />
      </div>
    </>
  );
}
