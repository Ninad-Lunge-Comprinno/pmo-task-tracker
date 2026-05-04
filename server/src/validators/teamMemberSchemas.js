import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

export const teamMemberIdSchema = z.object({
  params: z.object({
    id: objectId,
  }),
});

export const upsertTeamMemberSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(120),
    email: z.string().email().optional().or(z.literal("")),
    role: z.string().min(2).max(80).optional(),
    capacity: z.coerce.number().int().min(1).max(20).optional(),
    slackId: z.string().max(40).optional(),
    active: z.boolean().optional(),
  }),
});
