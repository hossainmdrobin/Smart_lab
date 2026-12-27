import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import SiteHeader from "@/components/public/layout/SiteHeader";
import SiteFooter from "@/components/public/layout/SiteFooter";
import Card from "@/components/ui/Card";
import { getServiceDetailData } from "@/src/lib/services/services";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { service } = await getServiceDetailData(slug);

  if (!service) {
    return {
      title: "Service Not Found | Laboratory of Algorithmic Life Sciences",
    };
  }

  return {
    title: `${service.title} | Laboratory of Algorithmic Life Sciences`,
    description: service.description
      ? service.description.slice(0, 160)
      : `${service.title} - Computational service from the Laboratory of Algorithmic Life Sciences`,
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const { settings, service } = await getServiceDetailData(slug);

  if (!service) {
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
            href="/services"
            className="text-sm font-semibold text-[#0E7C7B] hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2 rounded-md"
          >
            &larr; Back to Services
          </Link>
        </div>

        <Card className="overflow-hidden p-8 sm:p-10">
          <div className="space-y-8">
            <header>
              <span
                className="rounded-full bg-[#E6F4F5] px-3 py-0.5 text-xs font-semibold text-[#0E7C7B]"
              >
                {service.type}
              </span>
              <span
                className="ml-3 rounded-full bg-[#F1F5F9] px-3 py-0.5 text-xs font-semibold text-[#475569]"
              >
                {service.category}
              </span>
              <span className="ml-3 rounded-full bg-[#E6F4F5] px-3 py-0.5 text-xs font-semibold text-[#0E7C7B]">
                Published
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#10243A] sm:text-4xl">
                {service.title}
              </h1>
            </header>

            {service.image && (
              <div className="rounded-xl overflow-hidden border border-[#E2E8F0]">
                <Image
                  src={service.image.url}
                  alt={service.image.altText ?? `${service.title} service image`}
                  width={700}
                  height={400}
                  className="w-full h-auto object-cover"
                  sizes="(max-width: 768px) 100vw, 700px"
                  priority
                />
              </div>
            )}

            <section className="border-t border-[#E2E8F0] pt-8">
              <h2 className="text-xl font-bold text-[#10243A] mb-4">Overview</h2>
              <p className="text-base text-[#475569] leading-relaxed">
                {service.overview}
              </p>
            </section>

            {service.description && (
              <section className="border-t border-[#E2E8F0] pt-8">
                <h2 className="text-xl font-bold text-[#10243A] mb-4">Summary</h2>
                <p className="text-base text-[#475569] leading-relaxed">
                  {service.description}
                </p>
              </section>
            )}

            {service.keyFeatures.length > 0 && (
              <section className="border-t border-[#E2E8F0] pt-8">
                <h2 className="text-xl font-bold text-[#10243A] mb-4">Key Features</h2>
                <ul className="list-disc list-inside space-y-2 text-base text-[#475569] leading-relaxed">
                  {service.keyFeatures.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </section>
            )}

            {service.demoResult.length > 0 && (
              <section className="border-t border-[#E2E8F0] pt-8">
                <h2 className="text-xl font-bold text-[#10243A] mb-4">
                  Demonstration Results
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {service.demoResult.map((result) => (
                    <div
                      key={result.id}
                      className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] p-4 bg-white"
                    >
                      <div className="relative h-48 overflow-hidden rounded-lg border border-[#E2E8F0]">
                        <Image
                          src={result.url}
                          alt={result.altText ?? `Demo result for ${service.title}`}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {result.description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {service.frequentlyAskedQuestions.length > 0 && (
              <section className="border-t border-[#E2E8F0] pt-8">
                <h2 className="text-xl font-bold text-[#10243A] mb-4">
                  Frequently Asked Questions
                </h2>
                <div className="space-y-6">
                  {service.frequentlyAskedQuestions.map((faq, index) => (
                    <div key={index} className="border-b border-[#E2E8F0] pb-4 last:border-0">
                      <h3 className="text-base font-bold text-[#10243A] mb-1">
                        {faq.question}
                      </h3>
                      <p className="text-base text-[#475569] leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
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
