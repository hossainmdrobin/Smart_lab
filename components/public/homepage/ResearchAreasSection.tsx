import Link from "next/link";

import type { HomepageResearchTheme } from "@/src/lib/services/homepage";

export default function ResearchAreasSection({
  themes,
}: {
  themes: HomepageResearchTheme[];
}) {
  const safeThemes = Array.isArray(themes) ? themes : [];

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
      <div className="max-w-3xl">
        <h2 className="text-3xl font-bold tracking-tight text-[#10243A]">
          Research Areas
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-[#64748B]">
          Computational approaches to understanding molecular systems and
          advancing drug discovery research.
        </p>
      </div>

      {safeThemes.length > 0 ? (
        <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {safeThemes.map((theme) => {
            const href = theme.slug
              ? `/research?theme=${encodeURIComponent(theme.slug)}`
              : null;
            const backgroundUrl = theme.backgroundImage?.url;

            if (backgroundUrl) {
              return (
                <article
                  key={theme.id}
                  className="relative overflow-hidden rounded-xl border border-[#E2E8F0] bg-cover bg-center shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]"
                  style={{
                    backgroundImage: `url(${JSON.stringify(backgroundUrl)})`,
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-black/70"
                  />
                  <div className="relative p-6">
                    <h3 className="text-lg font-bold text-white">
                      {theme.name}
                    </h3>
                    {theme.description ? (
                      <p className="mt-3 text-sm leading-relaxed text-white/90">
                        {theme.description}
                      </p>
                    ) : null}
                    {href ? (
                      <div className="mt-5">
                        <Link
                          href={href}
                          className="rounded-md text-sm font-semibold text-white underline underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2"
                        >
                          Explore Research
                        </Link>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            }

            return (
              <article
                key={theme.id}
                className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]"
              >
                <h3 className="text-lg font-bold text-[#10243A]">
                  {theme.name}
                </h3>
                {theme.description ? (
                  <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                    {theme.description}
                  </p>
                ) : null}
                {href ? (
                  <div className="mt-5">
                    <Link
                      href={href}
                      className="rounded-md text-sm font-semibold text-[#0E7C7B] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2"
                    >
                      Explore Research
                    </Link>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
