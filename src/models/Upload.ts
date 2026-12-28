import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const uploadSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    mime: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export type UploadDoc = InferSchemaType<typeof uploadSchema>;
export const Upload: Model<UploadDoc> =
  (models.Upload as Model<UploadDoc>) || model<UploadDoc>("Upload", uploadSchema);
