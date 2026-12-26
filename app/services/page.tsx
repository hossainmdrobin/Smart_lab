import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import SiteHeader from "@/components/public/layout/SiteHeader";
import SiteFooter from "@/components/public/layout/SiteFooter";
import Card from "@/components/ui/Card";
import { ServicesSlider } from "@/components/public/services/ServicesSlider";
import { getServicesDirectoryData } from "@/src/lib/services/services";

export const metadata: Metadata = {
  title: "Services | Laboratory of Algorithmic Life Sciences",
  description:
    "Computational services offered by the Laboratory of Algorithmic Life Sciences in Dhaka, Bangladesh, supporting computational drug design, molecular docking, molecular dynamics, density functional theory, network pharmacology, and AI-driven drug discovery.",
};

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function firstString(value: string | string[] | undefined): string {
  if (value === undefined) return "";
  if (Array.isArray(value)) return value[0] || "";
  return value;
}

export default async function ServicesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const type = firstString(params.type);
  const category = firstString(params.category);
  const keyword = firstString(params.keyword);
  const q = firstString(params.q);

  const { settings, services, facets } = await getServicesDirectoryData({
    type: type || undefined,
    category: category || undefined,
    keyword: keyword || undefined,
    q: q || undefined,
  });

  const hasFilters = type.length > 0 || category.length > 0 || keyword.length > 0 || q.length > 0;
  const isEmpty = services.length === 0;

  const option = (value: string, label: string, selected: boolean) => (
    <option key={value} value={value} selected={selected}>
      {label}
    </option>
  );

  return (
    <div className="min-h-full bg-[#F5F8FA] text-[#1E293B]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-[#10243A]"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <header className="mb-12 border-b border-[#E2E8F0] pb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-[#10243A]">
                Services
              </h1>
              <p className="mt-3 max-w-3xl text-lg text-[#64748B]">
                Computational services supporting drug discovery research,
                including molecular docking, molecular dynamics simulations,
                density functional theory, network pharmacology, and AI-driven
                design. Content is published by the laboratory as it is
                reviewed and approved.
              </p>
            </div>
          </div>
        </header>

        <ServicesSlider />

        <section aria-label="Filter services" className="mb-10">
          <form action="/services" method="GET" className="space-y-4">
            <fieldset className="border border-[#E2E8F0] rounded-xl p-5 sm:p-6">
              <legend className="px-2 font-semibold text-[#10243A]">
                Filter services
              </legend>
              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="filter-type" className="text-sm font-medium text-[#475569]">
                    Type
                  </label>
                  <select
                    id="filter-type"
                    name="type"
                    defaultValue={type || undefined}
                    className="block w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0E7C7B]"
                  >
                    <option value="">All types</option>
                    {facets.types.map((t) => option(t, t, t === type))}
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="filter-category" className="text-sm font-medium text-[#475569]">
                    Category
                  </label>
                  <select
                    id="filter-category"
                    name="category"
                    defaultValue={category || undefined}
                    className="block w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0E7C7B]"
                  >
                    <option value="">All categories</option>
                    {facets.categories.map((c) => option(c, c, c === category))}
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="filter-keyword" className="text-sm font-medium text-[#475569]">
                    Keyword
                  </label>
                  <select
                    id="filter-keyword"
                    name="keyword"
                    defaultValue={keyword || undefined}
                    className="block w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0E7C7B]"
                  >
                    <option value="">All keywords</option>
                    {facets.keywords.map((k) => option(k, k, k === keyword))}
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="filter-q" className="text-sm font-medium text-[#475569]">
                    Search
                  </label>
                  <input
                    id="filter-q"
                    name="q"
                    defaultValue={q || undefined}
                    placeholder="Title, description, or features"
                    className="block w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0E7C7B]"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#475569]">&nbsp;</label>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="rounded-md bg-[#0E7C7B] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#0b6564] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2"
                    >
                      Filter
                    </button>
                    {hasFilters && (
                      <Link
                        href="/services"
                        className="rounded-md border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#1E293B] shadow-sm hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2"
                      >
                        Clear filters
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </fieldset>
          </form>
        </section>

        {hasFilters && (
          <p id="services-count" className="mb-6 text-sm text-[#64748B]">
            {services.length} service{services.length !== 1 ? "s" : ""} found
          </p>
        )}

        {!hasFilters && services.length === 0 ? (
          <Card className="p-12 text-center shadow-sm">
            <h2 className="text-xl font-bold text-[#10243A]">
              No Services Published Yet
            </h2>
            <p className="mt-3 text-base text-[#64748B] max-w-md mx-auto">
              Approved computational services will be listed here as they are
              published by the laboratory.
            </p>
            <div className="mt-6">
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-lg bg-[#0E7C7B] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0b6564] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2"
              >
                Return to Home
              </Link>
            </div>
          </Card>
        ) : (
          <>
            {isEmpty ? (
              <Card className="p-12 text-center shadow-sm">
                <h2 className="text-xl font-bold text-[#10243A]">
                  No Services Match Your Filters
                </h2>
                <p className="mt-3 text-base text-[#64748B] max-w-md mx-auto">
                  Try adjusting the type, keyword, or search terms to broaden
                  the results.
                </p>
                <div className="mt-6">
                  <Link
                    href="/services"
                    className="rounded-md bg-[#0E7C7B] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#0b6564] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2"
                  >
                    Clear filters
                  </Link>
                </div>
              </Card>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="grid" aria-label="Services">
                {services.map((service) => {
                  const imageAlt =
                    service.image?.altText ||
                    `${service.title} service image`;
                  return (
                    <Card
                      key={service.id}
                      className="p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full"
                    >
                      {service.image && (
                        <div className="relative h-40 overflow-hidden rounded-lg border border-[#E2E8F0] mb-4">
                          <Image
                            src={service.image.url}
                            alt={imageAlt}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover"
                          />
                        </div>
                      )}

                      <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-2">
                          <span
                            className="rounded-full bg-[#E6F4F5] px-3 py-0.5 text-xs font-semibold text-[#0E7C7B]"
                          >
                            {service.type}
                          </span>
                          <span
                            className="rounded-full bg-[#F1F5F9] px-3 py-0.5 text-xs font-semibold text-[#475569]"
                          >
                            {service.category}
                          </span>
                        </div>

                        <h2 className="text-xl font-bold tracking-tight text-[#10243A]">
                          <Link
                            href={`/services/${service.slug}`}
                            className="text-[#10243A] hover:text-[#0E7C7B] hover:underline"
                          >
                            {service.title}
                          </Link>
                        </h2>

                        <p className="text-sm text-[#475569] leading-relaxed">
                          {service.description}
                        </p>

                        {service.keywords.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-3">
                            {service.keywords.map((k) => (
                              <span
                                key={k}
                                className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs text-[#475569]"
                              >
                                {k}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-auto pt-4">
                          <Link
                            href={`/services/${service.slug}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E7C7B] px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0b6564]"
                          >
                            View service
                            <span aria-hidden="true">&#8594;</span>
                          </Link>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
