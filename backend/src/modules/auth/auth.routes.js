import { Router } from "express";
import { validate } from "../../middleware/validate.js";
import { login, register } from "./auth.controller.js";
import { loginBody, registerBody } from "./auth.validators.js";

const router = Router();

router.post("/register", validate({ body: registerBody }), register);
router.post("/login", validate({ body: loginBody }), login);

export default router;
