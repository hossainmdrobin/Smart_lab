import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IResearchTheme extends Document {
  name: string;
  slug: string;
  description?: string;
  featured?: boolean;
  order?: number;
  backgroundImage?: Types.ObjectId;
}

const ResearchThemeSchema = new Schema<IResearchTheme>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    backgroundImage: {
      type: Schema.Types.ObjectId,
      ref: "Media",
    },
  },
  { timestamps: true },
);

export const ResearchTheme: Model<IResearchTheme> =
  (mongoose.models.ResearchTheme as Model<IResearchTheme> | undefined) ??
  mongoose.model<IResearchTheme>("ResearchTheme", ResearchThemeSchema);

export default ResearchTheme;
