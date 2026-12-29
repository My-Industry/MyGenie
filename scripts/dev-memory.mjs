// Runs the app against a local MongoDB (no install or Docker needed), for setups with no database.
// Data persists in ./.mongo-data between runs.
// If MONGODB_URI is configured, that database is used instead, so the web and mobile apps
// never end up on different data.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import nextEnv from "@next/env";
import { MongoMemoryServer } from "mongodb-memory-server";

// Reads .env files the same way `next dev` does.
nextEnv.loadEnvConfig(process.cwd(), true);
const configured = process.env.MONGODB_URI;

let mongo;
if (configured) {
  console.log("Using the database from MONGODB_URI (no local MongoDB started).");
} else {
  mkdirSync(".mongo-data", { recursive: true });
  mongo = await MongoMemoryServer.create({
    instance: { dbPath: ".mongo-data", storageEngine: "wiredTiger", dbName: "mygenie" },
  });
  console.log(`MongoDB ready at ${mongo.getUri("mygenie")}`);
}
const uri = configured || mongo.getUri("mygenie");

const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-p", "4000"], {
  stdio: "inherit",
  env: { ...process.env, MONGODB_URI: uri },
});

let stopping = false;
async function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  next.kill();
  await mongo?.stop({ doCleanup: false });
  process.exit(code);
}
next.on("exit", (code) => stop(code ?? 0));
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
