import { Project } from "../models/Project.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { buildSlackStandupMessage, sendSlackMessage } from "../services/slackService.js";

export const previewSlackStandup = asyncHandler(async (request, response) => {
  const projects = await Project.find().populate("actions.owners").sort({ category: 1, name: 1 });
  response.json({ text: buildSlackStandupMessage(projects) });
});

export const sendSlackStandup = asyncHandler(async (request, response) => {
  const projects = await Project.find().populate("actions.owners").sort({ category: 1, name: 1 });
  const text = buildSlackStandupMessage(projects);

  await sendSlackMessage(text);

  response.json({ ok: true, text });
});
