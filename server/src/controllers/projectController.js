import { Project } from "../models/Project.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const normalizeProject = (body) => ({
  ...body,
  actions: body.actions.map((action) => ({
    ...action,
    dueDate: action.dueDate || undefined,
    progress: action.progress === "" ? undefined : action.progress,
  })),
});

export const listProjects = asyncHandler(async (request, response) => {
  const projects = await Project.find().populate("actions.owners").sort({ category: 1, name: 1 });
  response.json({ data: projects });
});

export const getProject = asyncHandler(async (request, response) => {
  const project = await Project.findById(request.validated.params.id).populate("actions.owners");

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  response.json({ data: project });
});

export const createProject = asyncHandler(async (request, response) => {
  const project = await Project.create(normalizeProject(request.validated.body));
  await project.populate("actions.owners");
  response.status(201).json({ data: project });
});

export const updateProject = asyncHandler(async (request, response) => {
  const project = await Project.findByIdAndUpdate(
    request.validated.params.id,
    normalizeProject(request.validated.body),
    {
      new: true,
      runValidators: true,
    },
  ).populate("actions.owners");

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  response.json({ data: project });
});

export const deleteProject = asyncHandler(async (request, response) => {
  const project = await Project.findByIdAndDelete(request.validated.params.id);

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  response.status(204).end();
});
