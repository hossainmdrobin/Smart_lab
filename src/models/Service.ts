import mongoose, { Schema, Document, Model } from "mongoose";
import {
  SERVICE_TYPES,
  SERVICE_CATEGORIES,
  type ServiceType,
  type ServiceCategory,
} from "@/src/lib/services/service-constants";

export type ServiceStatus = "draft" | "published" | "archived";

export const SERVICE_TYPES_MODEL: ServiceType[] = [...SERVICE_TYPES];
export const SERVICE_CATEGORIES_MODEL: ServiceCategory[] = [...SERVICE_CATEGORIES];

export interface IFaq {
  question: string;
  answer: string;
}

export interface IDemoResult {
  media: mongoose.Types.ObjectId;
  url?: string;
  altText?: string;
  description: string;
}

export interface IService extends Document {
  title: string;
  description: string;
  overview: string;
  keywords: string[];
  type: ServiceType;
  category: ServiceCategory;
  image?: mongoose.Types.ObjectId;
  keyFeatures: string[];
  demoResult: IDemoResult[];
  frequentlyAskedQuestions: IFaq[];
  slug: string;
  status: ServiceStatus;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MAX_KEYWORDS = 20;
const MAX_KEYWORD_LENGTH = 60;
const MAX_KEY_FEATURES = 30;
const MAX_KEY_FEATURE_LENGTH = 300;
const MAX_DEMO_RESULTS = 10;
const MAX_DEMO_RESULT_DESCRIPTION_LENGTH = 500;

function validateKeywords(value: unknown): boolean {
  if (!Array.isArray(value)) return false;
  if (value.length < 1 || value.length > MAX_KEYWORDS) return false;
  const seen = new Set<string>();
  for (const item of value) {
    const keyword = typeof item === "string" ? item.trim() : String(item).trim();
    if (keyword.length < 1 || keyword.length > MAX_KEYWORD_LENGTH) return false;
    const normalized = keyword.toLowerCase();
    if (seen.has(normalized)) return false;
    seen.add(normalized);
  }
  return true;
}

function validateKeyFeatures(value: unknown): boolean {
  if (!Array.isArray(value)) return false;
  if (value.length < 1 || value.length > MAX_KEY_FEATURES) return false;
  for (const item of value) {
    const feature = typeof item === "string" ? item.trim() : String(item).trim();
    if (feature.length < 1 || feature.length > MAX_KEY_FEATURE_LENGTH) return false;
  }
  return true;
}

function validateDemoResults(value: unknown): boolean {
  if (!Array.isArray(value)) return false;
  if (value.length < 1 || value.length > MAX_DEMO_RESULTS) return false;
  for (const item of value) {
    if (!item || typeof item !== "object") return false;
    const demo = item as { description?: unknown };
    const description = typeof demo.description === "string" ? demo.description.trim() : "";
    if (description.length < 1 || description.length > MAX_DEMO_RESULT_DESCRIPTION_LENGTH) return false;
  }
  return true;
}

const demoResultItemSchema = new Schema<IDemoResult>({
  media: {
    type: Schema.Types.ObjectId,
    ref: "Media",
    required: [true, "Media is required for each demo result"],
  },
  url: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+/, "URL must be a valid URL"],
  },
  altText: {
    type: String,
    trim: true,
    maxlength: [250, "Alt text cannot exceed 250 characters"],
  },
  description: {
    type: String,
    required: [true, "Description is required"],
    trim: true,
    minlength: [1, "Description cannot be empty"],
    maxlength: [MAX_DEMO_RESULT_DESCRIPTION_LENGTH, "Description cannot exceed 500 characters"],
  },
}, { _id: true });

const ServiceSchema = new Schema<IService>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [1, "Title cannot be empty"],
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [1, "Description cannot be empty"],
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    overview: {
      type: String,
      required: [true, "Overview is required"],
      trim: true,
      minlength: [1, "Overview cannot be empty"],
      maxlength: [5000, "Overview cannot exceed 5000 characters"],
    },
    keywords: {
      type: [String],
      required: [true, "Keywords are required"],
      validate: {
        validator: validateKeywords,
        message: "Keywords must be 1-20 items, each 1-60 characters, trimmed, and case-insensitively unique",
      },
    },
    type: {
      type: String,
      required: [true, "Type is required"],
      enum: {
        values: ["General", "Clinical"],
        message: "Type must be either General or Clinical",
      },
      trim: true,
      maxlength: [120, "Type cannot exceed 120 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: ["Proteomics", "Genomics", "Metagenomics", "Transcriptions", "Immunoinformatics", "ML and AI"],
        message: "Invalid service category",
      },
      trim: true,
      maxlength: [120, "Category cannot exceed 120 characters"],
      index: true,
    },
    image: {
      type: Schema.Types.ObjectId,
      ref: "Media",
    },
    keyFeatures: {
      type: [String],
      required: [true, "Key features are required"],
      validate: {
        validator: validateKeyFeatures,
        message: "Key features must be 1-30 items, each 1-300 characters, trimmed",
      },
    },
    demoResult: {
      type: [demoResultItemSchema],
      required: [true, "At least one demo result is required"],
      validate: {
        validator: validateDemoResults,
        message: `Demo results must be between 1 and ${MAX_DEMO_RESULTS} items`,
      },
    },
    frequentlyAskedQuestions: [
      {
        question: {
          type: String,
          required: [true, "Question is required"],
          trim: true,
          minlength: [1, "Question cannot be empty"],
          maxlength: [300, "Question cannot exceed 300 characters"],
        },
        answer: {
          type: String,
          required: [true, "Answer is required"],
          trim: true,
          minlength: [1, "Answer cannot be empty"],
          maxlength: [4000, "Answer cannot exceed 4000 characters"],
        },
      },
    ],
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [200, "Slug cannot exceed 200 characters"],
      index: true,
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug must be URL-friendly (lowercase letters, numbers, and hyphens)",
      ],
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

ServiceSchema.index({ status: 1, category: 1, createdAt: -1 });
ServiceSchema.index({ status: 1, type: 1, createdAt: -1 });
ServiceSchema.index({ status: 1, keywords: 1 });
ServiceSchema.index({ status: 1, updatedAt: -1 });

export const Service: Model<IService> =
  (mongoose.models.Service as Model<IService> | undefined) ??
  mongoose.model<IService>("Service", ServiceSchema);

export default Service;
