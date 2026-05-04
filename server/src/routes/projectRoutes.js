import { Router } from "express";
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} from "../controllers/projectController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { projectIdSchema, upsertProjectSchema } from "../validators/projectSchemas.js";

export const projectRouter = Router();

projectRouter.use(requireAuth);
projectRouter.get("/", listProjects);
projectRouter.get("/:id", validate(projectIdSchema), getProject);
projectRouter.post("/", validate(upsertProjectSchema), createProject);
projectRouter.put("/:id", validate(projectIdSchema.merge(upsertProjectSchema)), updateProject);
projectRouter.delete("/:id", validate(projectIdSchema), deleteProject);
