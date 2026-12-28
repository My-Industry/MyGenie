import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";
import { CATEGORIES, CURRENCIES, PRIORITIES, VISIBILITIES, WISH_TYPES } from "@/types";

const wishSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: WISH_TYPES, default: "manual" },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    image: { type: String, default: null },
    productUrl: { type: String, default: null },
    estimatedPrice: { type: Number, default: null, min: 0 },
    currency: { type: String, enum: CURRENCIES, default: "INR" },
    category: { type: String, enum: CATEGORIES, default: "Other" },
    priority: { type: String, enum: PRIORITIES, default: "want" },
    visibility: { type: String, enum: VISIBILITIES, default: "followers" },
  },
  { timestamps: true },
);
wishSchema.index({ userId: 1, createdAt: -1, _id: -1 });
wishSchema.index({ visibility: 1, createdAt: -1, _id: -1 });
wishSchema.index({ visibility: 1, category: 1, createdAt: -1, _id: -1 });
wishSchema.index({ image: 1 });

export type WishDoc = InferSchemaType<typeof wishSchema>;
export const Wish: Model<WishDoc> = (models.Wish as Model<WishDoc>) || model<WishDoc>("Wish", wishSchema);
