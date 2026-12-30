import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const userSchema = new Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    resetTokenHash: { type: String, select: false },
    resetExpiresAt: { type: Date, select: false },
    fullName: { type: String, default: "", trim: true },
    profileImage: { type: String, default: null },
    bio: { type: String, default: "" },
    isPrivate: { type: Boolean, default: false },
  },
  { timestamps: true },
);
userSchema.index({ profileImage: 1 });
userSchema.index({ isPrivate: 1 }, { partialFilterExpression: { isPrivate: true } });
userSchema.index({ resetTokenHash: 1 }, { sparse: true });

export type UserDoc = InferSchemaType<typeof userSchema>;
export const User: Model<UserDoc> = (models.User as Model<UserDoc>) || model<UserDoc>("User", userSchema);
