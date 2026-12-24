/**
 * SiteFooter — the closing band: name and contact.
 *
 * ⚠ ONE WHITE PORTRAIT CARD ON A BLACK FOOTER since 2026-12-24 (owner: "this
 * text needs to be in white on black portrait card with rounded edges", then
 * "change footer bg to black and card as white and text same as black"):
 * everything in it, centred, all of it black, on every screen; the size and the
 * weight alone tell the lines apart. Until then the text stood on the bare ground, the equations
 * running through it — two columns on a wide screen (the name on the left,
 * contact on the right), one centred stack below `lg`. The portrait orb and the tool stack that sat between them moved
 * UP to the landing's first slide on 2026-10-03 (owner; HeroStage).
 *
 * The two halves speak in the two hemisphere faces, which is the same split
 * the landing makes and the same one the orb itself draws:
 *   • name    → `font-digibra`, the logic face
 *   • contact → `font-graff` (Juturu), the creative face
 * Each uses its extra-bold for the label and its regular for the value.
 *
 * ⚠ Digibra's @font-face declares `font-weight: 400 700`, so `font-extrabold`
 * (800) CLAMPS to 700 — it renders at the face's own ceiling rather than being
 * synthesised into a fake bold. That is the intended look; do not "fix" it by
 * reaching for a heavier weight that does not exist in the file. Juturu is a
 * 100–900 variable, so its 800 is real.
 *
 * Behind the card runs a stream of equations at half strength (owner,
 * 2026-10-10; FooterFormulas), so the card stands `relative`, over it.
 *
 * A Server Component.
 */

import Image from "next/image";
import { FooterFormulas } from "@/components/footer/FooterFormulas";
import { SITE } from "@/constants/site";

/** Contact rows. Gmail, phone and website joined on 2026-10-02, WhatsApp on
 *  2026-10-13; a row whose value is empty (the phone, until it is supplied)
 *  is left out. */
const LINKS: { label: string; value: string; href: string; external: boolean; icon?: string }[] = [
  {
    label: "Gmail",
    value: SITE.email,
    href: `mailto:${SITE.email}`,
    external: false,
    icon: "/content/tools/gmail.svg",
  },
  // Beside Gmail, with its glyph in the same colour (owner, 2026-10-13).
  {
    label: "WhatsApp",
    value: SITE.whatsappNumber,
    href: SITE.whatsapp,
    external: true,
    icon: "/content/tools/whatsapp.svg",
  },
  { label: "Phone", value: SITE.phone, href: `tel:${SITE.phone.replace(/[^\d+]/g, "")}`, external: false },
  { label: "Website", value: SITE.website.replace(/^https?:\/\//, ""), href: SITE.website, external: true },
  { label: "LinkedIn", value: "/shrey-singh-0ba03545", href: SITE.linkedin, external: true },
  { label: "Resume", value: "Download PDF", href: SITE.resume, external: true },
].filter((l) => l.value);

/** The name is split so each half can take its own weight. */
const [FIRST, ...REST] = SITE.name.split(" ");

export function SiteFooter() {
  const year = new Date().getFullYear();
  const copyrightYears =
    year > SITE.inceptionYear ? `${SITE.inceptionYear}–${year}` : `${year}`;

  // The foot clears the home page's fixed black band (7svh, FootBand). (From
  // `lg` it cleared the facts tab rising out of the band too, 88px, until the
  // facts moved into the band's corners on 2026-10-13.)
  return (
    <footer className="relative w-full overflow-hidden bg-neutral-950 px-6 pb-[calc(3rem+7svh)] pt-12 sm:px-10">
      <FooterFormulas />
      {/* Taller than wide at every size: its least height is 5/4 of its
          width. */}
      <div
        data-contact-card
        className="relative mx-auto flex min-h-[27.5rem] w-full max-w-[22rem] flex-col items-center justify-between gap-7 rounded-[1.75rem] bg-white px-6 py-9 text-center text-neutral-950"
      >
        {/* Name — logic face. */}
        <div className="font-digibra">
          <p className="text-[clamp(1.7rem,3.4vw,2.1rem)] leading-[1.05]">
            <span className="font-extrabold">{FIRST}</span>{" "}
            <span className="font-normal">{REST.join(" ")}</span>
          </p>
          <p className="mt-2.5 text-[0.75rem] font-normal uppercase tracking-[0.16em]">{SITE.role}</p>
          {/* Where (2026-11-03). */}
          <p className="mt-1 text-[0.75rem] font-normal uppercase tracking-[0.16em]">
            Based in {SITE.city}, {SITE.country}
          </p>
        </div>

        {/* Contact — creative face. */}
        <div className="font-graff w-full">
          <p className="text-[0.72rem] font-extrabold uppercase tracking-[0.2em]">Get in touch</p>
          <ul className="mt-3.5 space-y-2">
            {LINKS.map((link) => (
              <li key={link.label} className="text-[0.95rem] leading-snug">
                {link.icon && (
                  // The glyphs' files are grey: black here, as the text.
                  <Image
                    src={link.icon}
                    alt=""
                    width={14}
                    height={14}
                    className="mr-1.5 inline-block size-3.5 -translate-y-px align-middle brightness-0"
                  />
                )}
                <span className="font-extrabold">{link.label}</span>
                <span aria-hidden className="px-1.5 font-normal text-neutral-400">
                  ·
                </span>
                <a
                  href={link.href}
                  {...(link.external
                    ? { target: "_blank", rel: "noreferrer noopener" }
                    : {})}
                  className="rounded-sm font-normal underline-offset-4 outline-none hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-neutral-950/60"
                >
                  {link.value}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="font-graff text-[0.75rem] font-normal">
          © {copyrightYears} {SITE.name}. All rights reserved.
        </p>
      </div>

      {/* The facts — Chess, Education, Part-time, Hobbies — stood here below
          `lg` until 2026-10-13: they are in the fixed band's two corners now,
          on every screen (BandFacts). */}
    </footer>
  );
}
