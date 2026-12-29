import mongoose from "mongoose";
import { Follow } from "@/models/Follow";
import { RateLimit } from "@/models/RateLimit";
import { Session } from "@/models/Session";
import { StoredFile } from "@/models/StoredFile";
import { Upload } from "@/models/Upload";
import { User } from "@/models/User";
import { Wish } from "@/models/Wish";

const globalCache = globalThis as typeof globalThis & { _mongo?: Promise<typeof mongoose> };

async function connect(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. See .env.example.");
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
  // Unique indexes are what prevent duplicate users and follows, so wait for them.
  await Promise.all([User, Follow, Wish, Session, RateLimit, Upload, StoredFile].map((m) => m.init()));
  return mongoose;
}

export function connectDb(): Promise<typeof mongoose> {
  globalCache._mongo ??= connect().catch((error) => {
    globalCache._mongo = undefined;
    throw error;
  });
  return globalCache._mongo;
}
