import { useEffect, type RefObject } from "react";

/** What the Tab key stops at. */
const STOPS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, iframe, audio[controls], video[controls], [tabindex]:not([tabindex="-1"])';

/**
 * While `open`, Tab goes round inside the window instead of out of it, into
 * the page it covers (2026-12-29: it left About me and every other pop-up).
 * The window says `aria-modal`, which only tells a screen reader so.
 */
export function useTabTrap(open: boolean, ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      const box = ref.current;
      if (e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey || !box) return;
      const stops = [...box.querySelectorAll<HTMLElement>(STOPS)].filter(
        (el) => el.tabIndex >= 0 && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden" && !el.closest("[inert]"),
      );
      if (!stops.length) return e.preventDefault();
      const at = document.activeElement;
      const way = e.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
      // Another stop that way, inside: the browser goes there by itself.
      if (at && box.contains(at) && stops.some((s) => s !== at && !s.contains(at) && at.compareDocumentPosition(s) & way)) return;
      e.preventDefault();
      stops[e.shiftKey ? stops.length - 1 : 0].focus();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open, ref]);
}
