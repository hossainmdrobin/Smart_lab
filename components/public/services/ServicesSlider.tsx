"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  SERVICE_CATEGORIES,
  type ServiceCategory,
} from "@/src/lib/services/service-data";
// import { type IService } from "@/src/models/Service";
import ServiceCard from "./ServiceCard";
import { IoGrid } from "react-icons/io5";
import { HomeService } from "@/src/lib/services/homepage";

export function ServicesSlider({ className, services }: { className?: string, services: HomeService[] }) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory | "All">("All");
  const [activeIndex, setActiveIndex] = useState(0);
  const [width, setWidth] = useState<number | null>(null);
  const touchStartX = useRef(0);
  // const monServices = getAllServices();
  // console.log("dsa;ldkfsj",monServices)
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
    () => activeCategory=="All"? services: services.filter((item)=>item.category?.toLowerCase() == activeCategory.toLowerCase() ),
    [activeCategory],
  );

  const slides = useMemo(() => {
    const result: HomeService[][] = [];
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
            const icon = isAll ? null : <IoGrid />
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
                  "flex flex-row items-center shrink-0 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2",
                  isActive
                    ? "bg-blue-600 border border-blue-600 text-white shadow-sm"
                    : "bg-white border border-[#E2E8F0] text-[#475569] hover:border-blue-200 hover:text-blue-600 hover:bg-blue-50",
                ].join(" ")}
              >
                {icon && (
                  <span
                    className={[
                      "mr-2 flex-shrink-0 text-center",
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
                    <ServiceCard flatIndex={flatIndex} service={service} />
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
                    className={`h-2 w-2 rounded-full transition-all duration-200 ${i === clampedIndex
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
