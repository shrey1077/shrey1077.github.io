/**
 * The page for an address that isn't here (2026-12-29) — it was the
 * framework's own black "404", with no way back into the site. The shell the
 * room pages share, one line, and two ways on. The static export writes it to
 * out/404.html, which GitHub Pages serves for every missing address.
 */

import type { Metadata } from "next";
import { PixelButton } from "@/components/home/PixelButton";
import { RoomPage } from "@/components/pages/RoomPage";

export const metadata: Metadata = {
  title: "Page not found",
  description: "There is no page at this address.",
};

export default function NotFound() {
  return (
    <RoomPage side="logic" eyebrow="Page not found" title="404" description="There is no page at this address.">
      <div className="flex flex-wrap gap-3">
        <PixelButton side="logic" href="/">
          Home
        </PixelButton>
        <PixelButton side="logic" href="/all-works">
          All Works
        </PixelButton>
      </div>
    </RoomPage>
  );
}
