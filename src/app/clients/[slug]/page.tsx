/**
 * Client detail route — `/clients/[slug]`.
 *
 * Branches on DATA, not code (docs/CLIENT_ARCHITECTURE.md):
 *   • a config in constants/clientExperiences.ts → the full ClientExperience
 *     (Tata IIS is the reference implementation), else
 *   • the minimal ClientWip page.
 *
 * `generateStaticParams` reads `routedClients()`, so every client that owns a
 * route is statically generated; `notFound()` guards unknown slugs. An entry
 * with its own `href` (the chess site) is skipped — it is a static file, not a
 * route, and would otherwise get an empty page.
 */

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { clientImage, pageMeta } from "@/constants/seo";
import { clientBySlug, routedClients } from "@/constants/clients";
import { clientExperienceBySlug } from "@/constants/clientExperiences";
import { ClientExperience } from "@/components/client/ClientExperience";
import { TataExperience } from "@/components/client/tata/TataExperience";
import { AzothExperience } from "@/components/client/azoth/AzothExperience";
import { UidExperience } from "@/components/client/uid/UidExperience";
import { CaseStudyExperience } from "@/components/client/case/CaseStudyExperience";
import { NEWSMOBILE_EXPERIENCE } from "@/constants/newsmobileExperience";
import { ABS_EXPERIENCE } from "@/constants/absExperience";
import { VIVID_EXPERIENCE } from "@/constants/vividExperience";
import { ClientWip } from "@/components/client/ClientWip";
import { HashSettle } from "@/components/experience/HashSettle";

interface ClientPageProps {
  params: Promise<{ slug: string }>;
}

/** Pre-render one page per known client. */
export function generateStaticParams() {
  return routedClients().map((client) => ({ slug: client.slug }));
}

export async function generateMetadata({
  params,
}: ClientPageProps): Promise<Metadata> {
  const { slug } = await params;
  const client = clientBySlug(slug);
  if (!client) return { title: "Client" };
  return pageMeta({
    title: client.name,
    description: `${client.essence} ${client.sector} — work by Shrey Singh.`,
    path: `/clients/${slug}/`,
    image: clientImage(slug, client.name),
  });
}

export default async function ClientPage({ params }: ClientPageProps) {
  const { slug } = await params;
  const client = clientBySlug(slug);
  if (!client) notFound();

  // Tata IIS runs a bespoke, directed layout (hero film → guidelines →
  // marquee → four work families → contact footer); every other configured
  // client uses the generic ClientExperience.
  if (slug === "tata-iis") {
    return (
      <>
        {/* A link to a section (the way back from a catalogue room) stays on it
            while the page above it settles. */}
        <HashSettle />
        <TataExperience />
      </>
    );
  }
  if (slug === "azoth-biotech") {
    return <AzothExperience />;
  }
  if (slug === "uid") {
    return <UidExperience />;
  }
  if (slug === "newsmobile") {
    return <CaseStudyExperience config={NEWSMOBILE_EXPERIENCE} />;
  }
  // ABS is a distributor: its room is organised by BRAND rather than by
  // commission, which is the same shape as NewsMobile's — several categories,
  // each a small case study with its own plates.
  if (slug === "abs") {
    return <CaseStudyExperience config={ABS_EXPERIENCE} />;
  }
  // Vivid (2026-10-15): one category, its plates in the freelance folder.
  if (slug === "vivid") {
    return <CaseStudyExperience config={VIVID_EXPERIENCE} />;
  }

  const experience = clientExperienceBySlug(slug);
  if (experience) {
    return <ClientExperience client={client} config={experience} />;
  }
  return <ClientWip client={client} />;
}
