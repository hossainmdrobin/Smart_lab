export const SERVICE_TYPES = ["General", "Clinical"] as const;

export const SERVICE_CATEGORIES = [
  "Proteomics",
  "Genomics",
  "Metagenomics",
  "Transcriptions",
  "Immunoinformatics",
  "ML and AI",
] as const;

export type ServiceType = (typeof SERVICE_TYPES)[number];
export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const MAX_DEMO_RESULTS = 10;
export const MAX_DEMO_RESULT_DESCRIPTION_LENGTH = 500;
