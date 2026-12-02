/**
 * The landing's two voices — "Left brain" and "Right brain" (2026-10-02).
 *
 * The layout and the cadence follow a reference the owner supplied: a headline
 * word over "brain", then a stack of short "I am …" lines. ⚠ THE LINES ARE
 * ORIGINAL, written for this portfolio. The reference is a well-known print
 * ad whose copy belongs to its makers, so it is not reproduced here.
 *
 * ⚠ FIVE LINES A SIDE, AND EACH ENDS ON ITS KEY WORD (owner, 2026-10-03): the
 * LAST WORD of every line is set bold (LeftRightBrain's `BoldLast`), so write
 * each line to land on the word that should carry it. Trailing punctuation
 * stays regular weight.
 *
 * ⚠ KEPT, NOT SHOWN since 2026-12-02 (owner: "remove (but remember) the left
 * and right text in brain artwork slide. only keep the bold headings saying
 * Think and Imagine, instead of Left and Right"): the slide shows only each
 * side's `heading` now; the words "Left" / "Right", their "brain" and the five
 * lines stay here, word for word, for LeftRightBrain's VOICES switch.
 */

export interface BrainVoice {
  /** The bold heading the slide shows since 2026-12-02: "Think" / "Imagine". */
  heading: string;
  /** The big word until then: "Left" / "Right" (with "brain" under it). */
  word: string;
  lines: string[];
}

export const LEFT_BRAIN: BrainVoice = {
  heading: "Think",
  word: "Left",
  lines: [
    "I am the left brain. I am logic.",
    "I think in grids, systems and structure.",
    "I measure twice and cut with precision.",
    "Every pixel has a reason, every layer a name.",
    "I turn a tangled brief into a clear plan.",
  ],
};

export const RIGHT_BRAIN: BrainVoice = {
  heading: "Imagine",
  word: "Right",
  lines: [
    "I am the right brain. I am colour.",
    "I dream in film, in paint, in light.",
    "I prompt, I sketch, I break the grid.",
    "I bring back what the world has lost.",
    "I am everything I imagine.",
  ],
};
