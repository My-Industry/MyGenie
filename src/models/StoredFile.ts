import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const storedFileSchema = new Schema({
  name: { type: String, required: true, unique: true },
  data: { type: Buffer, required: true },
});

export type StoredFileDoc = InferSchemaType<typeof storedFileSchema>;
export const StoredFile: Model<StoredFileDoc> =
  (models.StoredFile as Model<StoredFileDoc>) || model<StoredFileDoc>("StoredFile", storedFileSchema);
