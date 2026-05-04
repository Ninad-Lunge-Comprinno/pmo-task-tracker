import { ApiError } from "../utils/apiError.js";

export const notFound = (request, response, next) => {
  next(new ApiError(404, `Route not found: ${request.method} ${request.originalUrl}`));
};

export const errorHandler = (error, request, response, next) => {
  const statusCode = error.statusCode || 500;

  response.status(statusCode).json({
    message: error.message || "Something went wrong",
    details: error.details,
  });
};
