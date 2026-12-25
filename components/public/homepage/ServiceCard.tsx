"use client";

import Link from "next/link";
import Image from "next/image";

export interface SelectedService {
  id: string;
  title: string;
  category: string;
  description: string;
  keyFeatures: string[];
  image: { url: string; alt: string };
  link: string;
}

interface ServiceCardProps {
  service: SelectedService;
  isVisible?: boolean;
  index?: number;
  className?: string;
}

export function ServiceCard({
  service,
  isVisible = true,
  index = 0,
  className,
}: ServiceCardProps) {
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const revealState = isVisible
    ? "translate-y-0 opacity-100"
    : "translate-y-8 opacity-0";
  const revealTransition = reducedMotion
    ? ""
    : "transition-all duration-700 ease-out";

  const imageFallback =
    "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1200&auto=format&fit=crop";

  return (
    <article
      className={[
        "group relative flex flex-col h-full overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm transition-all duration-300",
        isVisible ? "hover:-translate-y-2 hover:shadow-xl" : "",
        `${revealState} ${revealTransition}`,
        className ?? "",
      ].join(" ")}
      style={{ transitionDelay: `${index * 120}ms` }}
    >
      <div className="relative h-[200px] md:h-[260px] overflow-hidden rounded-t-xl bg-[#F1F5F9]">
        <Image
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          src={service.image.url}
          alt={service.image.alt}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = imageFallback;
            e.currentTarget.alt = `Fallback image for ${service.title}`;
          }}
        />
      </div>
      <div className="p-6 md:p-8 flex-1 flex flex-col">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center rounded-full border border-[#0E7C7B]/20 bg-[#0E7C7B]/5 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.1em] uppercase text-[#0E7C7B]"
          >
            {service.category}
          </span>
        </div>
        <h3
          className="mt-3 text-lg md:text-xl font-bold tracking-tight text-[#10243A] group-hover:text-[#0E7C7B] transition-colors"
        >
          {service.title}
        </h3>
        <p className="mt-4 text-sm md:text-base leading-relaxed text-[#64748B] line-clamp-3">
          {service.description}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {service.keyFeatures.map((feature) => (
            <span
              key={feature}
              className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs text-[#475569]"
            >
              {feature}
            </span>
          ))}
        </div>
        <div className="mt-auto pt-4">
          <Link
            href={service.link}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7C7B] hover:text-[#0b6564] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2 rounded-md"
          >
            Explore Service
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
              &rarr;
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
