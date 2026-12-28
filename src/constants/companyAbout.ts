/**
 * The companies, a paragraph each, on their home slides (owner, 2026-10-20:
 * "write short descriptions about the company on Azoth, zabraku, ABS and
 * newsmobile slides. 50 words, only company info"; then, the same day,
 * "reduce text in all descriptions except tata iis" — cut to about half).
 *
 * About the company alone — not the owner's role there — and not repeating
 * what the slide already says beside it: Zabraku's and NewsMobile's cities
 * stand over their paragraphs, Zabraku's clients and NewsMobile's beats under
 * them. Every fact is the repo's own: clients.ts (cities, sectors), the
 * Azoth / ABS / NewsMobile experience configs and clientExperiences
 * (Zabraku's clients). Zabraku's own (rewritten 2026-12-28, owner: "rewrite
 * small text and mention things like AR/Vr and tech used in our portfolio") is
 * out of its 2021 portfolio: "AR / VR Development" (p. 15, Our Services) and
 * the installations on pp. 17–41 — the Liva mirror, the Adidas touch map and
 * LED treadmill, the Tecno robot goalkeeper, the Star Wars RFID maze, the
 * Smartwater projection room. None is new; a fact added here should be one of those
 * files' first.
 */

export const COMPANY_ABOUT = {
  "azoth-biotech":
    "Azoth Biotech is a Noida-based biotech house growing medicine, materials and market-ready brands out of mushrooms — from nootropics and supplements to mycelium packaging and vegan leather.",
  abs:
    "ABS Wholesale, of Santa Fe Springs, California, is a one-stop supplier to smoke shops, liquor stores, gas stations and 7\u2060-\u2060Eleven stores: drinks, chocolate, candles, glassware, accessories, tobacco and vapes, and brands of its own.",
  zabraku:
    "We bring brands to life with AR/VR, AI robotics, RFID, touch maps, interactive mirrors, LED installations and immersive projection.",
  newsmobile:
    "NewsMobile is a digital news platform, at newsmobile.in and newsmobile.asia, telling the day’s stories in formats built for the feed — news cards, data infographics and explainers.",
} as const;
