"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";

import { ServiceCard, type SelectedService } from "./ServiceCard";

const DEFAULT_SERVICES: SelectedService[] = [
  {
    id: "computational-drug-design",
    title: "Computational Drug Design",
    category: "AI & Machine Learning",
    description:
      "Structure- and ligand-based strategies to identify, evaluate, and optimize candidate molecules using computational screening.",
    keyFeatures: ["In silico screening", "QSAR modeling", "Property optimization"],
    image: {
      url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop",
      alt: "Computational drug design laboratory workspace",
    },
    link: "/services",
  },
  {
    id: "density-functional-theory",
    title: "Density Functional Theory",
    category: "Quantum Chemistry",
    description:
      "Quantum mechanical calculations investigating electronic structure and molecular stability at an atomic level.",
    keyFeatures: ["Electronic structure", "Reaction mechanisms", "Molecular stability"],
    image: {
      url: "https://images.unsplash.com/photo-1532853873771-91360836fd0e?q=80&w=1200&auto=format&fit=crop",
      alt: "Molecular structure visualization for density functional theory",
    },
    link: "/services",
  },
  {
    id: "molecular-docking",
    title: "Molecular Docking",
    category: "Molecular Modeling",
    description:
      "Predicting preferred orientation and binding affinities between small molecules and macromolecular targets.",
    keyFeatures: ["Binding pose prediction", "Scoring functions", "Active site analysis"],
    image: {
      url: "https://images.unsplash.com/photo-1485827304877-74794e7a9442?q=80&w=1200&auto=format&fit=crop",
      alt: "Molecular docking simulation interface",
    },
    link: "/services",
  },
  {
    id: "molecular-dynamics",
    title: "Molecular Dynamics Simulation",
    category: "Simulation",
    description:
      "Simulating physical movements of atoms and molecules over time to understand conformational dynamics.",
    keyFeatures: ["All-atom simulation", "Trajectory analysis", "Free energy calculations"],
    image: {
      url: "https://images.unsplash.com/photo-1531293446712-560902ec85e6?q=80&w=1200&auto=format&fit=crop",
      alt: "Molecular dynamics simulation workflow",
    },
    link: "/services",
  },
  {
    id: "network-pharmacology",
    title: "Network Pharmacology",
    category: "Systems Biology",
    description:
      "Analyzing multi-target drug interactions and biological networks to understand complex therapeutic mechanisms.",
    keyFeatures: ["Target-pathway mapping", "Protein interaction networks", "Systems synergy"],
    image: {
      url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1200&auto=format&fit=crop",
      alt: "Network pharmacology data visualization",
    },
    link: "/services",
  },
  {
    id: "ai-drug-discovery",
    title: "AI in Drug Discovery",
    category: "Artificial Intelligence",
    description:
      "Data-driven predictive modeling applied to biomedical and chemical datasets for bioactivity and toxicity prediction.",
    keyFeatures: ["Graph neural networks", "Transformer models", "Cross-validation"],
    image: {
      url: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=1200&auto=format&fit=crop",
      alt: "Artificial intelligence drug discovery platform",
    },
    link: "/services",
  },
];

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const AUTOPLAY_INTERVAL = 5000;
const SWIPE_THRESHOLD = 40;

function subscribeToReducedMotion(onChange: () => void): () => void {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot(): boolean {
  return typeof window !== "undefined"
    ? window.matchMedia(REDUCED_MOTION_QUERY).matches
    : false;
}

function getServerReducedMotionSnapshot(): boolean {
  return false;
}

function getCardsPerSlide(width: number): number {
  if (width >= 1024) return 3;
  if (width >= 768) return 2;
  return 1;
}

interface SelectedServicesCarouselProps {
  services?: SelectedService[];
  "aria-label"?: string;
}

export default function SelectedServicesCarousel({
  services = DEFAULT_SERVICES,
  "aria-label": ariaLabel = "Selected services carousel",
}: SelectedServicesCarouselProps) {
  const [width, setWidth] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [touchStart, setTouchStart] = useState<{ x: number } | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot,
  );

  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const updateWidth = () => {
      setWidth(typeof window !== "undefined" ? window.innerWidth : 1024);
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cardsPerSlide = useMemo(
    () => (width === null ? 3 : getCardsPerSlide(width)),
    [width],
  );
  const totalSlides = Math.max(
    1,
    Math.ceil(services.length / cardsPerSlide),
  );
  const clampedIndex = Math.min(activeIndex, totalSlides - 1);

  useEffect(() => {
    if (isPaused || totalSlides <= 1 || reducedMotion) return;
    timerRef.current = setTimeout(() => {
      setActiveIndex((i) => (i + 1) % totalSlides);
    }, AUTOPLAY_INTERVAL);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [clampedIndex, isPaused, totalSlides, reducedMotion]);

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex(((index % totalSlides) + totalSlides) % totalSlides);
      setDragOffset(0);
    },
    [totalSlides],
  );

  const next = useCallback(() => {
    setActiveIndex((i) => (i + 1) % totalSlides);
    setDragOffset(0);
  }, [totalSlides]);

  const prev = useCallback(() => {
    setActiveIndex((i) => (i - 1 + totalSlides) % totalSlides);
    setDragOffset(0);
  }, [totalSlides]);

  const slides = useMemo(() => {
    const groups: SelectedService[][] = [];
    for (let i = 0; i < services.length; i += cardsPerSlide) {
      groups.push(services.slice(i, i + cardsPerSlide));
    }
    return groups.length > 0 ? groups : [[]];
  }, [services, cardsPerSlide]);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      setTouchStart({ x: e.touches[0].clientX });
      setDragOffset(0);
      setIsPaused(true);
    },
    [],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!touchStart) return;
      const delta = e.touches[0].clientX - touchStart.x;
      setDragOffset(delta);
    },
    [touchStart],
  );

  const handleTouchEnd = useCallback(() => {
    if (!touchStart) return;
    setIsPaused(false);
    if (dragOffset < -SWIPE_THRESHOLD) {
      next();
    } else if (dragOffset > SWIPE_THRESHOLD) {
      prev();
    }
    setTouchStart(null);
    setDragOffset(0);
  }, [touchStart, dragOffset, next, prev]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    },
    [next, prev],
  );

  if (services.length === 0) return null;

  const showControls = totalSlides > 1;
  const offset = reducedMotion || dragOffset === 0 ? 0 : dragOffset;
  const cardWidthPercent = 100 / cardsPerSlide;
  const dragOffsetPercent =
    width !== null ? (offset / width) * cardWidthPercent : 0;
  const transform = `translateX(-${
    clampedIndex * 100 + dragOffsetPercent
  }%)`;
  const transition = reducedMotion || dragOffset !== 0
    ? "none"
    : "transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]";

  const shown = reducedMotion || inView;
  const revealState = shown
    ? "translate-y-0 opacity-100"
    : "translate-y-8 opacity-0";
  const revealTransition = reducedMotion
    ? ""
    : "transition-all duration-700 ease-out";

  return (
    <section
      ref={sectionRef}
      aria-labelledby="selected-services-heading"
      aria-label={ariaLabel}
      className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <div
        className={`flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center ${revealState} ${revealTransition}`}
        style={{ transitionDelay: "0ms" }}
      >
        <div>
          <span
            className="inline-flex items-center gap-2 rounded-full border border-[#0E7C7B]/20 bg-[#0E7C7B]/5 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#0E7C7B] motion-safe:animate-pulse"
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[#0E7C7B] motion-safe:animate-pulse"
            />
            WHAT I OFFER
          </span>
          <h2
            id="selected-services-heading"
            className="mt-4 text-3xl md:text-4xl font-bold tracking-tight text-[#10243A]"
          >
            Selected Services
          </h2>
          <p className="mt-4 text-base md:text-lg leading-relaxed text-[#64748B] max-w-md">
            Thoughtful digital solutions designed to turn ideas into impactful
            products.
          </p>
        </div>
        <div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7C7B] hover:text-[#0b6564] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2 rounded-md"
          >
            View All Services
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
              &rarr;
            </span>
          </Link>
        </div>
      </div>

      <div
        className="relative mt-12 overflow-hidden group"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          ref={trackRef}
          className="flex transition-transform"
          style={{ transform, transition }}
        >
          {slides.map((group, groupIndex) => (
            <div
              key={groupIndex}
              className="shrink-0 w-full flex gap-10"
            >
              {group.map((service, cardIndex) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  isVisible={shown}
                  index={groupIndex * cardsPerSlide + cardIndex}
                  className="flex-1"
                />
              ))}
            </div>
          ))}
        </div>

        {showControls && (
          <>
            <button
              type="button"
              onClick={prev}
              disabled={totalSlides <= 1}
              aria-label="Previous service"
              className="absolute left-0 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center h-12 w-12 rounded-full border border-[#E2E8F0] bg-white/95 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C7B] transition-all disabled:opacity-50 disabled:pointer-events-none shadow-sm group-hover:scale-105"
            >
              <span className="text-[#10243A] font-bold text-lg">&#8249;</span>
            </button>
            <button
              type="button"
              onClick={next}
              disabled={totalSlides <= 1}
              aria-label="Next service"
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center h-12 w-12 rounded-full border border-[#E2E8F0] bg-white/95 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C7B] transition-all disabled:opacity-50 disabled:pointer-events-none shadow-sm group-hover:scale-105"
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
                  className={`h-2 w-6 rounded-full transition-all ${
                    i === clampedIndex
                      ? "bg-[#0E7C7B]"
                      : "bg-[#E2E8F0] hover:bg-[#94A3B8]"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
