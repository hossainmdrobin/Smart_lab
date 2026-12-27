export interface IService {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  href: string;
}

export const SERVICE_CATEGORIES = [
  "Proteomics",
  "Genomics",
  "Metagenomics",
  "Transcriptomics",
  "Immunoinformatics",
  "ML & AI",
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

const CATEGORY_ICONS: Record<ServiceCategory, string> = {
  Proteomics:
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L3 7l9 5 9-5-9-5z"/><path d="M12 17L3 22l9-5 9 5-9-5z"/></svg>',
  Genomics:
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  Metagenomics:
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><path d="M12 2v1m0 18v1M4.93 4.93l1.41 1.41m12.78 12.78 1.41 1.41M4.93 19.07l1.41-1.41M19.07 4.93l1.41-1.41"/></svg>',
  Transcriptomics:
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.42 8.52a10 10 0 0 0-2.83-5.65 0.5 0.5 0 1 0-0.7 0.71 9 9 0 0 1 2.53 5.06 0.5 0.5 0 0 0 0.7 0 10 10 0 0 0 0.3-0.12z"/><path d="M15.3 16.3a10 10 0 0 0-5.06-2.53 0.5 0.5 0 1 0-0 0.7 9 9 0 0 1 5.06 2.53 0.5 0.5 0 0 0 0.7 0 10 10 0 0 0 0.12-0.3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/></svg>',
  Immunoinformatics:
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/><circle cx="12" cy="8" r="2"/></svg>',
  "ML & AI":
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M12 12l2 2 4-4"/></svg>',
};

export const SERVICES: IService[] = [
  {
    id: "proteomics-profiling",
    title: "Proteomics Profiling",
    description:
      "Comprehensive protein identification, quantification, and post-translational modification analysis using mass spectrometry and computational workflows.",
    image:
      "https://images.unsplash.com/photo-1551081883-b4973ba69f7f?q=80&w=1200&auto=format&fit=crop",
    category: "Proteomics",
    href: "/services/proteomics-profiling",
  },
  {
    id: "genomics-sequencing",
    title: "Genomics Sequencing",
    description:
      "End-to-end genomic sequence analysis, variant calling, and comparative genomics pipelines for research and discovery applications.",
    image:
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee159?q=80&w=1200&auto=format&fit=crop",
    category: "Genomics",
    href: "/services/genomics-sequencing",
  },
  {
    id: "metagenomics-studies",
    title: "Metagenomics Studies",
    description:
      "Microbial community profiling and functional annotation from environmental and clinical samples using shotgun metagenomic data.",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1200&auto=format&fit=crop",
    category: "Metagenomics",
    href: "/services/metagenomics-studies",
  },
  {
    id: "transcriptome-analysis",
    title: "Transcriptome Analysis",
    description:
      "RNA-seq differential expression, isoform quantification, and pathway enrichment analysis to study gene regulation across conditions.",
    image:
      "https://images.unsplash.com/photo-1559756924-2b05a2df20e1?q=80&w=1200&auto=format&fit=crop",
    category: "Transcriptomics",
    href: "/services/transcriptome-analysis",
  },
  {
    id: "immune-repertoire",
    title: "Immune Repertoire Analysis",
    description:
      "B-cell and T-cell receptor repertoire profiling, epitope prediction, and immunoinformatics for vaccine and immunotherapy research.",
    image:
      "https://images.unsplash.com/photo-1623696782936-03e2b23a38d5?q=80&w=1200&auto=format&fit=crop",
    category: "Immunoinformatics",
    href: "/services/immune-repertoire",
  },
  {
    id: "ml-drug-discovery",
    title: "Machine Learning Drug Discovery",
    description:
      "AI-driven compound screening, molecular property prediction, and generative design pipelines to accelerate therapeutic discovery.",
    image:
      "https://images.unsplash.com/photo-1677442136019-217803ad9556?q=80&w=1200&auto=format&fit=crop",
    category: "ML & AI",
    href: "/services/ml-drug-discovery",
  },
  {
    id: "structure-modeling",
    title: "Protein Structure Modeling",
    description:
      "Homology modeling, structure validation, and molecular visualization to support structure-guided drug design and mechanistic studies.",
    image:
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee159?q=80&w=1200&auto=format&fit=crop",
    category: "Proteomics",
    href: "/services/structure-modeling",
  },
  {
    id: "pathway-enrichment",
    title: "Pathway Enrichment Analysis",
    description:
      "Gene set enrichment, pathway mapping, and network pharmacology analysis to interpret omics data in biological context.",
    image:
      "https://images.unsplash.com/photo-1559756924-2b05a2df20e1?q=80&w=1200&auto=format&fit=crop",
    category: "Genomics",
    href: "/services/pathway-enrichment",
  },
];

export function getServicesByCategory(category: ServiceCategory | "All"): IService[] {
  if (category === "All") return SERVICES;
  return SERVICES.filter((s) => s.category === category);
}

export function categoryIcon(category: ServiceCategory): string {
  return CATEGORY_ICONS[category];
}
