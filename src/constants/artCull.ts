/**
 * artCull — what the owner took off Arts & Crafts (2026-12-31: "remove these
 * images from art section", with a picture of each): two ink studies, and all
 * four field photographs — so that collection goes with them. Both places
 * leave them out: the home page's slide and /arts-and-crafts.
 *
 * The files stay in public/content/art; to bring a piece back, delete its
 * line. By collection folder and file name, without the extension.
 */

const ART_OFF: ReadonlySet<string> = new Set([
  // The cup studies: contrast, balance, rhythm.
  "Ink and Pattern/03",
  // The V pattern print.
  "Ink and Pattern/04",
  // The child on the ground; the porter and the red bus; the balloons at
  // night; the temple door.
  "Field Photographs/01",
  "Field Photographs/02",
  "Field Photographs/03",
  "Field Photographs/04",
  // The stepped calendar with a foot and a hand in the picture; 02 is the
  // same view without them (owner, the same day).
  "Model Making/01",
]);

/** Whether a piece still shows — `file` as a name or any path to it. */
export function artShows(collection: string, file: string): boolean {
  const stem = file.slice(file.lastIndexOf("/") + 1).replace(/\.\w+$/, "");
  return !ART_OFF.has(`${collection}/${stem}`);
}
