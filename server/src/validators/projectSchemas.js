import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

const actionSchema = z.object({
  text: z.string().min(2).max(600),
  owners: z.array(objectId).default([]),
  externalOwners: z.array(z.string().min(2).max(120)).default([]),
  dueDate: z.string().datetime().optional().or(z.literal("")),
  progress: z.coerce.number().min(0).max(100).optional().or(z.literal("")),
  status: z.enum(["open", "in-progress", "done", "blocked"]).default("open"),
});

export const projectIdSchema = z.object({
  params: z.object({
    id: objectId,
  }),
});

export const upsertProjectSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(160),
    category: z.enum(["ongoing", "presales"]),
    status: z.enum(["on-track", "at-risk", "blocked", "waiting"]),
    description: z.string().max(1000).optional(),
    actions: z.array(actionSchema).default([]),
  }),
});
