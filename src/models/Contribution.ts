import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";
import { CONTRIBUTION_STATUSES } from "@/types";

const contributionSchema = new Schema(
  {
    wishId: { type: Schema.Types.ObjectId, ref: "Wish", required: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    contributorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: CONTRIBUTION_STATUSES, default: "pending" },
    /** Who has not yet seen the latest event: a request, an answer or a message. */
    unreadFor: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);
contributionSchema.index({ wishId: 1, contributorId: 1 }, { unique: true });
contributionSchema.index({ ownerId: 1, updatedAt: -1 });
contributionSchema.index({ contributorId: 1, updatedAt: -1 });
contributionSchema.index({ unreadFor: 1 });

export type ContributionDoc = InferSchemaType<typeof contributionSchema>;
export const Contribution: Model<ContributionDoc> =
  (models.Contribution as Model<ContributionDoc>) || model<ContributionDoc>("Contribution", contributionSchema);
