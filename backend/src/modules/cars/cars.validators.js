import { z } from "zod";

export const carIdParams = z.object({
  id: z.string().uuid(),
});

export const listCarsQuery = z
  .object({
    search: z.string().trim().min(1).max(100).optional(),
    brand: z.string().trim().min(1).max(100).optional(),
    condition: z.enum(["NEW", "USED"]).optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional(),
    year: z.coerce.number().int().min(1950).max(2100).optional(),
    sizeCategoryId: z.string().uuid().optional(),
    bodyTypeId: z.string().uuid().optional(),
    isChinese: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
  })
  .refine(
    (query) =>
      query.minPrice === undefined ||
      query.maxPrice === undefined ||
      query.minPrice <= query.maxPrice,
    { message: "minPrice cannot be greater than maxPrice", path: ["minPrice"] }
  );
