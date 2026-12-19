import { AppError } from "../utils/AppError.js";

export function validate(schemas) {
  return (req, res, next) => {
    const details = [];

    for (const part of ["params", "query", "body"]) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part] ?? {});
      if (result.success) {
        req[part] = result.data;
      } else {
        for (const issue of result.error.issues) {
          details.push({
            in: part,
            field: issue.path.join(".") || undefined,
            message: issue.message,
          });
        }
      }
    }

    if (details.length > 0) {
      return next(new AppError("Invalid input", 400, details));
    }
    next();
  };
}
