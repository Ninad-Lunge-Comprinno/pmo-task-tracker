import { Router } from "express";
import {
  createTeamMember,
  deleteTeamMember,
  listTeamMembers,
  updateTeamMember,
} from "../controllers/teamMemberController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { teamMemberIdSchema, upsertTeamMemberSchema } from "../validators/teamMemberSchemas.js";

export const teamMemberRouter = Router();

teamMemberRouter.use(requireAuth);
teamMemberRouter.get("/", listTeamMembers);
teamMemberRouter.post("/", validate(upsertTeamMemberSchema), createTeamMember);
teamMemberRouter.put("/:id", validate(teamMemberIdSchema.merge(upsertTeamMemberSchema)), updateTeamMember);
teamMemberRouter.delete("/:id", validate(teamMemberIdSchema), deleteTeamMember);
