import { ApiError } from "../utils/apiError.js";

export const validate = (schema) => (request, response, next) => {
  const parsed = schema.safeParse({
    body: request.body,
    params: request.params,
    query: request.query,
  });

  if (!parsed.success) {
    next(new ApiError(400, "Validation failed", parsed.error.flatten()));
    return;
  }

  request.validated = parsed.data;
  next();
};
