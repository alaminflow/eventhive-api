import { Router } from "express";
import validateRequest from "../../middleware/validateRequest.js";
import { authController } from "./auth.controller.js";
import { signupSchema, loginSchema } from "./auth.validation.js";

const router = Router();

router.post(
  "/signup",
  validateRequest({ body: signupSchema }),
  authController.signup,
);

router.post(
  "/login",
  validateRequest({ body: loginSchema }),
  authController.login,
);

export const authRoute = router;
