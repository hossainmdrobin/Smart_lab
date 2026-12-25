import mongoose, { Schema, Document, Model } from "mongoose";

export type ServiceStatus = "draft" | "published" | "archived";

export interface IFaq {
  question: string;
  answer: string;
}

export interface IService extends Document {
  title: string;
  description: string;
  overview: string;
  keywords: string[];
  type: string;
  image?: mongoose.Types.ObjectId;
  keyFeatures: string[];
  demoResult: string;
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
      trim: true,
      minlength: [1, "Type cannot be empty"],
      maxlength: [120, "Type cannot exceed 120 characters"],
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
      type: String,
      required: [true, "Demo result is required"],
      trim: true,
      minlength: [1, "Demo result cannot be empty"],
      maxlength: [20000, "Demo result cannot exceed 20000 characters"],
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

ServiceSchema.index({ status: 1, type: 1, createdAt: -1 });
ServiceSchema.index({ status: 1, keywords: 1 });
ServiceSchema.index({ status: 1, updatedAt: -1 });

export const Service: Model<IService> =
  (mongoose.models.Service as Model<IService> | undefined) ??
  mongoose.model<IService>("Service", ServiceSchema);

export default Service;
