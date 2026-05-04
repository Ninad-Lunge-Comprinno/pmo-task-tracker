import dotenv from "dotenv";

dotenv.config();

const required = ["MONGO_URI", "JWT_SECRET"];

export const validateEnv = () => {
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length) {
    throw new Error(`Missing required environment variable(s): ${missing.join(", ")}`);
  }
};

export const env = {
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGO_URI || "",
  mongoDbName: process.env.MONGO_DB_NAME || "",
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "8h",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  clientOrigins: (process.env.CLIENT_ORIGINS || process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  slackWebhookUrl: process.env.SLACK_WEBHOOK_URL || "",
  seedAdminName: process.env.SEED_ADMIN_NAME || "PMO Admin",
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || "admin@example.com",
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!",
};
