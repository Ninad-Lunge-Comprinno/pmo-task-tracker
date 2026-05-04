import { Router } from "express";
import { previewSlackStandup, sendSlackStandup } from "../controllers/slackController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

export const slackRouter = Router();

slackRouter.use(requireAuth);
slackRouter.get("/preview", previewSlackStandup);
slackRouter.post("/send", sendSlackStandup);
