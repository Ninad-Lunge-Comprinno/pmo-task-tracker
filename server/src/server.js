import { app } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env, validateEnv } from "./config/env.js";

try {
  validateEnv();
  await connectDatabase();

  app.listen(env.port, "0.0.0.0", () => {
    console.log(`API server running on port ${env.port}`);
  });
} catch (error) {
  console.error("Server startup failed");
  console.error(error.message);
  process.exit(1);
}
