// ============================================================
// ArcadeKit — Room layout
// Room pages are private, short-lived invite links with no content
// of their own, so they must stay out of search results. robots.txt
// lets crawlers fetch them so they can see this noindex (a blocked
// page can't be told to leave the index).
// ============================================================

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Game Room",
  robots: { index: false, follow: false },
};

export default function RoomLayout({ children }: { children: React.ReactNode }) {
  return children;
}
