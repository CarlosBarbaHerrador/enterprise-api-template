import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { loginSchema, refreshTokenSchema, registerSchema } from "../validators/auth.validator.js";

const router = Router();

router.post("/register", validate({ body: registerSchema }), authController.register);
router.post("/login", validate({ body: loginSchema }), authController.login);
router.post("/refresh", validate({ body: refreshTokenSchema }), authController.refresh);
router.post("/logout", authenticate, authController.logout);

export { router as authRouter };
