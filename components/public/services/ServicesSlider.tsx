"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  SERVICE_CATEGORIES,
  type IService,
  type ServiceCategory,
  getServicesByCategory,
} from "@/src/lib/services/service-data";


function Icons() {
  const icons: Record<ServiceCategory, React.ReactNode> = {
    Proteomics: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2L3 7l9 5 9-5-9-5z" />
        <path d="M12 17L3 22l9-5 9 5-9-5z" />
      </svg>
    ),
    Genomics: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    Metagenomics: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v1m0 18v1M4.93 4.93l1.41 1.41m12.78 12.78 1.41 1.41M4.93 19.07l1.41-1.41M19.07 4.93l1.41-1.41" />
      </svg>
    ),
    Transcriptomics: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19.42 8.52a10 10 0 0 0-2.83-5.65 0.5 0.5 0 1 0-0.7 0.71 9 9 0 0 1 2.53 5.06 0.5 0.5 0 0 0 0.7 0 10 10 0 0 0 0.3-0.12z" />
        <path d="M15.3 16.3a10 10 0 0 0-5.06-2.53 0.5 0.5 0 1 0-0 0.7 9 9 0 0 1 5.06 2.53 0.5 0.5 0 0 0 0.7 0 10 10 0 0 0 0.12-0.3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
      </svg>
    ),
    Immunoinformatics: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
        <circle cx="12" cy="8" r="2" />
      </svg>
    ),
    "ML & AI": (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M12 12l2 2 4-4" />
      </svg>
    ),
  };
  return icons;
}

const ICONS = Icons();

export function ServicesSlider({ className }: { className?: string }) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory | "All">("All");
  const [activeIndex, setActiveIndex] = useState(0);
  const [width, setWidth] = useState<number | null>(null);
  const touchStartX = useRef(0);

  useEffect(() => {
    const update = () => {
      setWidth(typeof window !== "undefined" ? window.innerWidth : 1024);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const cardsPerSlide = useMemo(() => {
    if (!width) return 3;
    if (width < 768) return 1;
    if (width < 1024) return 2;
    return 3;
  }, [width]);

  const filtered = useMemo(
    () => getServicesByCategory(activeCategory),
    [activeCategory],
  );

  const slides = useMemo(() => {
    const result: IService[][] = [];
    for (let i = 0; i < filtered.length; i += cardsPerSlide) {
      result.push(filtered.slice(i, i + cardsPerSlide));
    }
    return result;
  }, [filtered, cardsPerSlide]);

  const totalSlides = slides.length;

  const clampedIndex = Math.max(0, Math.min(activeIndex, totalSlides - 1));

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex(((index % totalSlides) + totalSlides) % totalSlides);
    },
    [totalSlides],
  );

  const next = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveIndex((i) => (i + 1) % totalSlides);
  }, [totalSlides]);

  const prev = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveIndex((i) => (i - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const endX = e.changedTouches[0].clientX;
      const diff = touchStartX.current - endX;
      if (diff > 40) next();
      else if (diff < -40) prev();
    },
    [next, prev],
  );

  if (filtered.length === 0) {
    return (
      <section
        className={[
          "mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8",
          className ?? "",
        ].join(" ")}
      >
        <div className="text-center py-12">
          <p className="text-base text-[#64748B]">
            No services available in this category yet.
          </p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section
        className={[
          "mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8",
          className ?? "",
        ].join(" ")}
      >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wider uppercase text-blue-600">
            Our Core Capabilities
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#10243A] lg:text-4xl">
            General Bioinformatics{" "}
            <span className="text-blue-600">Services</span>
          </h2>
        </div>
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 transition-colors"
          aria-label="See all services"
        >
          See All<span aria-hidden="true"> &rarr;</span>
        </Link>
      </div>

      <nav
        aria-label="Service categories"
        className="flex gap-3 overflow-x-auto pb-2 mb-8 scrollbar-hide sm:overflow-visible sm:pb-0 sm:mb-0"
      >
      {([
        "All",
        ...SERVICE_CATEGORIES,
      ] as ("All" | ServiceCategory)[]).map((category) => {
        const isActive = activeCategory === category;
        const isAll = category === "All";
        const label = isAll ? "All Categories" : category;
        const icon = isAll ? null : ICONS[category];
        return (
          <button
            key={category}
            type="button"
            onClick={() => {
              setActiveCategory(isAll ? "All" : (category as ServiceCategory));
              setActiveIndex(0);
            }}
            aria-pressed={isActive}
            className={[
              "shrink-0 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2",
              isActive
                ? "bg-blue-600 border border-blue-600 text-white shadow-sm"
                : "bg-white border border-[#E2E8F0] text-[#475569] hover:border-blue-200 hover:text-blue-600 hover:bg-blue-50",
            ].join(" ")}
          >
            {icon && (
              <span
                className={[
                  "mr-2 flex-shrink-0",
                  isActive ? "text-white" : "text-[#94A3B8]",
                ].join(" ")}
                aria-hidden="true"
              >
                {icon}
              </span>
            )}
            {label}
          </button>
        );
      })}
      </nav>

      <div
        className="relative mt-4 overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${clampedIndex * 100}%)` }}
          key={activeCategory}
        >
          {slides.map((slideServices, slideIndex) => (
            <div
              key={slideIndex}
              className="shrink-0 w-full flex gap-6"
            >
              {slideServices.map((service, cardIndex) => {
                const flatIndex = slideIndex * cardsPerSlide + cardIndex;
                return (
                  <div
                    key={service.id}
                    className="shrink-0 w-full max-w-md flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-md group"
                  >
                    <div className="relative h-64 overflow-hidden bg-[#F1F5F9] group-hover:scale-105 transition-transform duration-500">
                      <Image
                        src={service.image}
                        alt={`${service.title} service`}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://images.unsplash.com/photo-1551081883-b4973ba69f7f?q=80&w=1200&auto=format&fit=crop";
                          e.currentTarget.alt = `Illustration for ${service.title}`;
                        }}
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col gap-4">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 uppercase tracking-tighter"
                      >
                        {service.category}
                      </span>
                      <h3
                        className={[
                          "text-lg font-bold tracking-tight text-[#10243A] group-hover:text-blue-600 transition-colors",
                          "slide-enter",
                        ].join(" ")}
                        style={{ animationDelay: `${flatIndex * 70}ms` }}
                      >
                        {service.title}
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed line-clamp-3 flex-1">
                        {service.description}
                      </p>
                      <Link
                        href={service.href}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 rounded-md transition-colors mt-auto"
                      >
                        Explore Service<span aria-hidden="true"> &rarr;</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {totalSlides > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              disabled={totalSlides <= 1}
              aria-label="Previous slide"
              className={[
                "absolute left-0 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center h-12 w-12 rounded-full border border-[#E2E8F0] bg-white/95 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 shadow-sm transition-colors disabled:opacity-50 disabled:pointer-events-none",
                totalSlides <= 1 ? "opacity-50 pointer-events-none" : "",
              ].join(" ")}
            >
              <span className="text-[#10243A] font-bold text-lg">&#8249;</span>
            </button>
            <button
              type="button"
              onClick={next}
              disabled={totalSlides <= 1}
              aria-label="Next slide"
              className={[
                "absolute right-0 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center h-12 w-12 rounded-full border border-[#E2E8F0] bg-white/95 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 shadow-sm transition-colors disabled:opacity-50 disabled:pointer-events-none",
                totalSlides <= 1 ? "opacity-50 pointer-events-none" : "",
              ].join(" ")}
            >
              <span className="text-[#10243A] font-bold text-lg">&#8250;</span>
            </button>

            <div className="mt-6 flex justify-center gap-2">
              {Array.from({ length: totalSlides }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === clampedIndex ? "true" : undefined}
                  className={`h-2 w-2 rounded-full transition-all duration-200 ${
                    i === clampedIndex
                      ? "bg-blue-600 w-8"
                      : "bg-[#E2E8F0] hover:bg-blue-300"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
    <style jsx>{`
      @keyframes slideUpFade {
        from {
          opacity: 0;
          transform: translateY(16px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .slide-enter {
        animation: slideUpFade 500ms ease-out forwards;
        opacity: 0;
      }
    `}</style>
    </>
  );
}

export default ServicesSlider;
