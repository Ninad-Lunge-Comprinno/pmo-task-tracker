import { Router } from "express";
import { login, me } from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { loginSchema } from "../validators/authSchemas.js";

export const authRouter = Router();

authRouter.post("/login", validate(loginSchema), login);
authRouter.get("/me", requireAuth, me);
