// Runs the app against a local throwaway MongoDB (no install or Docker needed).
// Data persists in ./.mongo-data between runs.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { MongoMemoryServer } from "mongodb-memory-server";

mkdirSync(".mongo-data", { recursive: true });
const mongo = await MongoMemoryServer.create({
  instance: { dbPath: ".mongo-data", storageEngine: "wiredTiger", dbName: "mygenie" },
});
const uri = mongo.getUri("mygenie");
console.log(`MongoDB ready at ${uri}`);

const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev"], {
  stdio: "inherit",
  env: { ...process.env, MONGODB_URI: uri },
});

let stopping = false;
async function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  next.kill();
  await mongo.stop({ doCleanup: false });
  process.exit(code);
}
next.on("exit", (code) => stop(code ?? 0));
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
