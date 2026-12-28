import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const followSchema = new Schema(
  {
    followerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    followingId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
followSchema.index({ followerId: 1, followingId: 1 }, { unique: true });
followSchema.index({ followerId: 1, _id: -1 });
followSchema.index({ followingId: 1, _id: -1 });

export type FollowDoc = InferSchemaType<typeof followSchema>;
export const Follow: Model<FollowDoc> =
  (models.Follow as Model<FollowDoc>) || model<FollowDoc>("Follow", followSchema);
