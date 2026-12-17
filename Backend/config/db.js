import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { env } from "./env.js";
let memoryServer = null;
let connectionMode = "mongodb-atlas";
function getDatabaseMode() {
  return connectionMode;
}
async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }
  let uri = env.mongoUri;
  if (!uri) {
    if (env.nodeEnv === "production" && process.env.ALLOW_EMBEDDED_MONGO !== "true") {
      throw new Error(
        "MONGODB_URI environment variable is required in production to connect to MongoDB Atlas."
      );
    }
    const dbPath = path.resolve(process.cwd(), ".mongodb-data");
    try {
      fs.mkdirSync(dbPath, { recursive: true });
      memoryServer = await MongoMemoryServer.create({
        instance: {
          dbName: "agritech",
          dbPath,
          storageEngine: "wiredTiger"
        }
      });
      connectionMode = "embedded-persistent";
      uri = memoryServer.getUri("agritech");
    } catch {
      memoryServer = await MongoMemoryServer.create({
        instance: {
          dbName: "agritech"
        }
      });
      connectionMode = "embedded-memory";
      uri = memoryServer.getUri("agritech");
    }
  } else {
    connectionMode = "mongodb-atlas";
  }
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, {
    autoIndex: true,
    serverSelectionTimeoutMS: 1e4
  });
  return mongoose;
}
async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
export {
  connectDatabase,
  disconnectDatabase,
  getDatabaseMode
};
