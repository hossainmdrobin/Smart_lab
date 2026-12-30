import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMedia extends Document {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  altText?: string;
  uploadedBy: mongoose.Types.ObjectId;
}

const MediaSchema = new Schema<IMedia>(
  {
    filename: {
      type: String,
      trim: true,
    },
    originalName: {
      type: String,
      trim: true,
    },
    mimeType: {
      type: String,
      trim: true,
      lowercase: true,
    },
    size: {
      type: Number,
      min: [0, "Size cannot be negative"],
    },
    url: {
      type: String,
      trim: true,
    },
    altText: {
      type: String,
      trim: true,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

export const Media: Model<IMedia> =
  (mongoose.models.Media as Model<IMedia> | undefined) ??
  mongoose.model<IMedia>("Media", MediaSchema);

export default Media;
