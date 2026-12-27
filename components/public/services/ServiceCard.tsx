import { HomeService } from '@/src/lib/services/homepage'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

export default function ServiceCard({ service,flatIndex }: {flatIndex:number, service: HomeService }) {
    return (
        <div
            key={service.slug}
            className="shrink-0 w-full max-w-md flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-md group"
        >
            <div className="relative h-64 overflow-hidden bg-[#F1F5F9] group-hover:scale-105 transition-transform duration-500">
                <Image
                    src={service.image?.url}
                    alt={`${service.title} service`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover"
                    loading="lazy"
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
                    href={`/service/${service.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 rounded-md transition-colors mt-auto"
                >
                    Explore Service<span aria-hidden="true"> &rarr;</span>
                </Link>
            </div>
        </div>
    )
}
