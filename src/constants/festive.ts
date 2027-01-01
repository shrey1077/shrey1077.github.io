/**
 * festive — the season's dressing on the home page (owner, 2026-12-24: "can we
 * have minimal snow fall on our page, will later disable it on jan 7. and a
 * santa hat over the circle where my pics appear"): the snow (Snow) and the
 * hat on the photo's ring (SantaHat, in PortraitOrb).
 * ⚠ THE HAT IS OFF since 2026-12-28 (owner: "remove the santa cap from main
 * page, keep the snow fall"): HAT_ON, kept.
 *
 * ⚠ IT TAKES ITSELF OFF: from FESTIVE_UNTIL on — midnight in India at the end
 * of 1 January 2027 (owner, that day: "remove the sticker and snowfall at 12 am
 * tonight"; 7 January before) — nothing is drawn, with nothing to push then. To take it off
 * sooner, set FESTIVE_ON to false; to bring it back another year, move the
 * date. Read it through useFestive: the site is built once and read for weeks,
 * so the date is the visitor's, never the build's.
 */
export const FESTIVE_ON = true;
export const HAT_ON = false;
/** The New Year sticker in the first slide's corner (NewYearSticker; owner,
 *  2026-12-31). It goes with the snow, on the same date. */
export const NEW_YEAR_ON = true;
export const FESTIVE_UNTIL = Date.parse("2027-01-02T00:00:00+05:30");
