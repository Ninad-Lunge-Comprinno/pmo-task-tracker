import mongoose from "mongoose";
import { env } from "./env.js";

const maskMongoUri = (uri) => {
  try {
    const parsed = new URL(uri);

    if (parsed.password) parsed.password = "****";
    if (parsed.username) parsed.username = "****";

    return parsed.toString();
  } catch {
    return uri.replace(/\/\/([^:@]+):([^@]+)@/, "//****:****@");
  }
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isRetryableConnectionError = (error) => {
  const message = error?.message || "";
  return (
    message.includes("tlsv1 alert internal error") ||
    message.includes("ECONNRESET") ||
    message.includes("ECONNREFUSED") ||
    message.includes("querySrv") ||
    message.includes("network") ||
    message.includes("connection")
  );
};

export const connectDatabase = async () => {
  mongoose.set("strictQuery", true);

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await mongoose.connect(env.mongoUri, {
        ...(env.mongoDbName ? { dbName: env.mongoDbName } : {}),
        maxPoolSize: 5,
        serverSelectionTimeoutMS: 10000,
      });
      console.log(`MongoDB connected to database: ${mongoose.connection.name}`);
      return;
    } catch (error) {
      await mongoose.disconnect().catch(() => {});

      if (!isRetryableConnectionError(error) || attempt === 3) {
        const message = [
          `Unable to connect to MongoDB at ${maskMongoUri(env.mongoUri)}.`,
          "Start MongoDB locally with `npm run db:up`, or update MONGO_URI in server/.env to a running MongoDB instance.",
          `Original error: ${error.message}`,
        ].join(" ");

        throw new Error(message);
      }

      const delay = attempt * 1500;
      console.warn(`MongoDB connection failed on attempt ${attempt}. Retrying in ${delay}ms...`);
      await wait(delay);
    }
  }
};
