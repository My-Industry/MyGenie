import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const messageSchema = new Schema(
  {
    contributionId: { type: Schema.Types.ObjectId, ref: "Contribution", required: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
messageSchema.index({ contributionId: 1, _id: -1 });

export type MessageDoc = InferSchemaType<typeof messageSchema>;
export const Message: Model<MessageDoc> =
  (models.Message as Model<MessageDoc>) || model<MessageDoc>("Message", messageSchema);
