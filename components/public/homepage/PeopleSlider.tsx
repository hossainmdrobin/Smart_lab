"use client";

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

import Card from "@/components/ui/Card";

export interface SliderPerson {
  id: string;
  fullName: string;
  role: string;
  status: string;
  photo?: { id: string; url: string; altText?: string } | null;
}

function RoleLabel({ role }: { role: string }) {
  const text = role
    .split("-")
    .map((w) => w.slice(0, 1).toUpperCase() + w.slice(1))
    .join(" ");
  return (
    <span className="rounded-full border border-[#E2E8F0] bg-[#F1F5F9] px-3 py-1 text-xs font-semibold text-[#64748B]">
      {text}
    </span>
  );
}

export default function PeopleSlider({
  people,
  interval = 5000,
}: {
  people: SliderPerson[];
  interval?: number;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [slideWidth, setSlideWidth] = useState(100);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const updateSlideWidth = () => {
      const width = typeof window !== "undefined" ? window.innerWidth : 1024;
      setSlideWidth(width < 640 ? 100 : 25);
    };
    updateSlideWidth();
    window.addEventListener("resize", updateSlideWidth);
    return () => window.removeEventListener("resize", updateSlideWidth);
  }, []);

  const visibleCount = useMemo(() => {
    if (slideWidth >= 100) return 1;
    return 4;
  }, [slideWidth]);

  const totalSlides = Math.max(1, people.length - visibleCount + 1);

  const clampedIndex = Math.min(activeIndex, totalSlides - 1);

  useEffect(() => {
    if (isPaused || totalSlides <= 1 || clampedIndex !== activeIndex) return;
    timerRef.current = setTimeout(() => {
      setActiveIndex((i) => (i + 1) % totalSlides);
    }, interval);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [clampedIndex, isPaused, interval, totalSlides, activeIndex]);

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex(((index % totalSlides) + totalSlides) % totalSlides);
    },
    [totalSlides],
  );

  const next = useCallback(() => {
    setActiveIndex((i) => (i + 1) % totalSlides);
  }, [totalSlides]);

  const prev = useCallback(() => {
    setActiveIndex((i) => (i - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const visiblePeople = useMemo(() => {
    const result: SliderPerson[] = [];
    for (let i = 0; i < visibleCount; i++) {
      result.push(people[(clampedIndex + i) % people.length]);
    }
    return result;
  }, [clampedIndex, people, visibleCount]);

  if (!people || people.length === 0) return null;

  return (
    <section
      aria-labelledby="people-slider-heading"
      className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6"
    >
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <h2 id="people-slider-heading" className="text-3xl font-bold tracking-tight text-[#10243A]">
            Our Research Team
          </h2>
          <p className="mt-3 text-base text-[#64748B]">
            Meet the members of the Laboratory of Algorithmic Life Sciences.
          </p>
        </div>
        <div>
          <Link
            href="/people"
            className="text-sm font-semibold text-[#0E7C7B] hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2 rounded-md"
          >
            View All Members
          </Link>
        </div>
      </div>

      <div
        className="relative mt-6 overflow-hidden group"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className="flex gap-6 transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${clampedIndex * slideWidth}%)` }}
        >
          {visiblePeople.map((p) => (
            <div
              key={p.id}
              className="shrink-0 min-w-full sm:min-w-[calc(25%-1.5rem)]"
            >
              <Card className="p-5 h-full">
                <div className="flex items-center gap-4">
                  {p.photo?.url ? (
                    <img
                      src={p.photo.url}
                      alt={p.photo.altText ?? `Photo of ${p.fullName}`}
                      width={72}
                      height={72}
                      className="h-[72px] w-[72px] rounded-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="h-[72px] w-[72px] rounded-full border border-[#E2E8F0] bg-[#F1F5F9] flex items-center justify-center"
                    >
                      <span className="text-[10px] font-semibold text-[#94A3B8]">
                        Photo
                      </span>
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#10243A]">
                      {p.fullName}
                    </h3>
                    <div className="mt-2">
                      <RoleLabel role={p.role} />
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <Link
                    href={`/people/${p.id}`}
                    className="text-sm font-semibold text-[#10243A] hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2 rounded-md"
                  >
                    View profile
                  </Link>
                </div>
              </Card>
            </div>
          ))}
        </div>

        {totalSlides > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              disabled={totalSlides <= 1}
              aria-label="Previous team member"
              className="absolute left-0 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center h-12 w-12 rounded-full border border-[#E2E8F0] bg-white/90 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] transition-colors disabled:opacity-50 disabled:pointer-events-none"
            >
              <span className="text-[#10243A] font-bold text-lg">&#8249;</span>
            </button>
            <button
              type="button"
              onClick={next}
              disabled={totalSlides <= 1}
              aria-label="Next team member"
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center h-12 w-12 rounded-full border border-[#E2E8F0] bg-white/90 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] transition-colors disabled:opacity-50 disabled:pointer-events-none"
            >
              <span className="text-[#10243A] font-bold text-lg">&#8250;</span>
            </button>
          </>
        )}

        {totalSlides > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            {Array.from({ length: totalSlides }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === clampedIndex ? "true" : undefined}
                className={`h-2 w-2 rounded-full transition-colors ${i === clampedIndex ? "bg-[#0E7C7B]" : "bg-[#E2E8F0] hover:bg-[#94A3B8]"}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
