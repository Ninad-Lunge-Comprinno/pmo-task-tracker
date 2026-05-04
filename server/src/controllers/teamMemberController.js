import { TeamMember } from "../models/TeamMember.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listTeamMembers = asyncHandler(async (request, response) => {
  const members = await TeamMember.find().sort({ active: -1, name: 1 });
  response.json({ data: members });
});

export const createTeamMember = asyncHandler(async (request, response) => {
  const member = await TeamMember.create(request.validated.body);
  response.status(201).json({ data: member });
});

export const updateTeamMember = asyncHandler(async (request, response) => {
  const member = await TeamMember.findByIdAndUpdate(request.validated.params.id, request.validated.body, {
    new: true,
    runValidators: true,
  });

  if (!member) {
    throw new ApiError(404, "Team member not found");
  }

  response.json({ data: member });
});

export const deleteTeamMember = asyncHandler(async (request, response) => {
  const member = await TeamMember.findByIdAndDelete(request.validated.params.id);

  if (!member) {
    throw new ApiError(404, "Team member not found");
  }

  response.status(204).end();
});
