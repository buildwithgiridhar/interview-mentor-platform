import { Router } from "express";
import { validate } from "../middleware/validate";
import { registerSchema, loginSchema } from "../controllers/auth.schemas";
import { register, login } from "../controllers/auth.controller";

const router = Router();

router.post("/register", validate({ body: registerSchema }), register);
router.post("/login", validate({ body: loginSchema }), login);

export default router;
