import { Router } from "express";
import { Role } from "@prisma/client";
import * as usersController from "../controllers/users.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { userIdSchema, updateUserSchema, listUsersQuerySchema } from "../validators/users.validator.js";

const router = Router();

router.get("/",
  authenticate,
  authorize(Role.ADMIN, Role.SUPER_ADMIN),
  validate({ query: listUsersQuerySchema }),
  usersController.listUsers,
);

router.get("/:id",
  authenticate,
  validate({ params: userIdSchema }),
  usersController.getUserById,
);

router.patch("/:id",
  authenticate,
  authorize(Role.ADMIN, Role.SUPER_ADMIN),
  validate({ params: userIdSchema, body: updateUserSchema }),
  usersController.updateUser,
);

router.delete("/:id",
  authenticate,
  authorize(Role.SUPER_ADMIN),
  validate({ params: userIdSchema }),
  usersController.deleteUser,
);

export { router as usersRouter };
