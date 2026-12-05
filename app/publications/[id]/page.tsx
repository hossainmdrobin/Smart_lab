import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/public/layout/SiteHeader";
import SiteFooter from "@/components/public/layout/SiteFooter";
import Card from "@/components/ui/Card";
import { getPublicationDetailData } from "@/src/lib/services/publications";

/* eslint-disable @next/next/no-img-element */

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const { publication } = await getPublicationDetailData(id);

  if (!publication) {
    return {
      title: "Publication Not Found | Laboratory of Algorithmic Life Sciences",
    };
  }

  return {
    title: `${publication.title} | Laboratory of Algorithmic Life Sciences`,
    description: publication.abstract
      ? publication.abstract.slice(0, 160)
      : `${publication.title} - ${publication.journal} (${publication.year})`,
  };
}

function TypeLabel({ type }: { type: string }) {
  const displayMap: Record<string, string> = {
    "journal-article": "Journal Article",
    review: "Review",
    preprint: "Preprint",
    other: "Other",
  };
  return (
    <span className="rounded-full bg-[#E6F4F5] px-3 py-0.5 text-xs font-semibold text-[#0E7C7B]">
      {displayMap[type] || type}
    </span>
  );
}

function renderAuthors(authors: { person: string | null; name: string }[]) {
  return (
    <span>
      {authors.map((author, index) => (
        <span key={index}>
          {author.person ? (
            <Link
              href={`/people/${author.person}`}
              className="text-[#0E7C7B] hover:underline"
            >
              {author.name}
            </Link>
          ) : (
            <span>{author.name}</span>
          )}
          {index < authors.length - 1 && <span className="text-[#475569]">, </span>}
        </span>
      ))}
    </span>
  );
}

export default async function PublicationDetailPage({ params }: PageProps) {
  const { id } = await params;
  const { settings, publication } = await getPublicationDetailData(id);

  if (!publication) {
    notFound();
  }

  return (
    <div className="min-h-full bg-[#F5F8FA] text-[#1E293B]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-[#10243A]"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link
            href="/publications"
            className="text-sm font-semibold text-[#0E7C7B] hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2 rounded-md"
          >
            &larr; Back to Publications
          </Link>
        </div>

        <Card className="overflow-hidden p-8 sm:p-10">
          <div className="space-y-8">
            <header>
              <TypeLabel type={publication.type} />
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#10243A] sm:text-4xl">
                {publication.title}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-[#64748B]">
                <span className="font-medium text-[#475569]">
                  {renderAuthors(publication.authors)}
                </span>
                <span aria-hidden="true">\u2022</span>
                <span className="italic">
                  {publication.journal}
                  {publication.volume && ` ${publication.volume}`}
                  {publication.issue && `(${publication.issue})`}
                  {publication.pages && `: ${publication.pages}`}
                  <span className="not-italic"> ({publication.year})</span>
                </span>
              </div>
            </header>

            {publication.abstract && (
              <section className="border-t border-[#E2E8F0] pt-8">
                <h2 className="text-xl font-bold text-[#10243A] mb-4">Abstract</h2>
                <div className="prose text-[#475569] leading-relaxed whitespace-pre-line">
                  {publication.abstract}
                </div>
              </section>
            )}

            {publication.researchTags.length > 0 && (
              <section className="border-t border-[#E2E8F0] pt-8">
                <h2 className="text-xl font-bold text-[#10243A] mb-4">Research Themes</h2>
                <div className="flex flex-wrap gap-2">
                  {publication.researchTags.map((rt) => (
                    <span
                      key={rt.id}
                      className="rounded-lg bg-[#E6F4F8] px-3 py-1.5 text-sm font-medium text-[#0E7C7B]"
                    >
                      {rt.name}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {publication.relatedPeople.length > 0 && (
              <section className="border-t border-[#E2E8F0] pt-8">
                <h2 className="text-xl font-bold text-[#10243A] mb-4">Authors (Team Members)</h2>
                <ul className="space-y-2">
                  {publication.relatedPeople.map((rp) => (
                    <li key={rp.id}>
                      <Link
                        href={`/people/${rp.id}`}
                        className="text-base font-medium text-[#0E7C7B] hover:underline"
                      >
                        {rp.fullName}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {publication.relatedProject && (
              <section className="border-t border-[#E2E8F0] pt-8">
                <h2 className="text-xl font-bold text-[#10243A] mb-4">Related Project</h2>
                <p className="text-base text-[#475569]">
                  <Link
                    href={`/projects/${publication.relatedProject.id}`}
                    className="font-medium text-[#0E7C7B] hover:underline"
                  >
                    {publication.relatedProject.title}
                  </Link>
                </p>
              </section>
            )}

            <section className="border-t border-[#E2E8F0] pt-8">
              <h2 className="text-xl font-bold text-[#10243A] mb-4">Links</h2>
              <div className="flex flex-wrap items-center gap-4">
                {publication.doi && (
                  <a
                    href={`https://doi.org/${publication.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0E7C7B] hover:bg-[#F8FAFC]"
                  >
                    <span>DOI:</span>
                    <span className="font-mono">{publication.doi}</span>
                    <span aria-hidden="true">\u2197</span>
                  </a>
                )}
                {publication.publisherUrl && (
                  <a
                    href={publication.publisherUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0E7C7B] hover:bg-[#F8FAFC]"
                  >
                    Publisher Link
                    <span aria-hidden="true">\u2197</span>
                  </a>
                )}
                {publication.repositoryUrl && (
                  <a
                    href={publication.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0E7C7B] hover:bg-[#F8FAFC]"
                  >
                    Repository
                    <span aria-hidden="true">\u2197</span>
                  </a>
                )}
                {publication.datasetUrl && (
                  <a
                    href={publication.datasetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0E7C7B] hover:bg-[#F8FAFC]"
                  >
                    Dataset
                    <span aria-hidden="true">\u2197</span>
                  </a>
                )}
              </div>
            </section>

            {publication.figure && (
              <section className="border-t border-[#E2E8F0] pt-8">
                <h2 className="text-xl font-bold text-[#10243A] mb-4">Figure</h2>
                <div className="rounded-xl overflow-hidden border border-[#E2E8F0]">
                  <img
                    src={publication.figure.url}
                    alt={publication.figure.altText ?? `Figure for ${publication.title}`}
                    className="w-full h-auto"
                  />
                </div>
              </section>
            )}
          </div>
        </Card>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}