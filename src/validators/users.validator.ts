import { z } from "zod";
import type { Role } from "@prisma/client";

const roles = ["USER", "ADMIN", "SUPER_ADMIN"] as const;
type RoleEnum = (typeof roles)[number];

export const updateUserSchema = z.object({
  email: z.string().email("Invalid email format").optional(),
  name: z.string().min(2, "Name must be at least 2 characters").max(100).optional(),
  role: z.enum(roles as unknown as [RoleEnum, ...RoleEnum[]]).optional(),
  isActive: z.boolean().optional(),
});

export const userIdSchema = z.object({
  id: z.string().uuid("Invalid user ID format"),
});

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  role: z.enum(roles as unknown as [RoleEnum, ...RoleEnum[]]).optional(),
  search: z.string().max(100).optional(),
  isActive: z.coerce.boolean().optional(),
});
