import express from "express";
import * as ctrl from "../controllers/auth.controllers.js";
import { validar } from "../middlewares/validar.js";
import { loginSchema, registroSchema } from "../schemas/auth.schemas.js";

const router = express.Router();

router.post("/api/auth/registro", validar(registroSchema), ctrl.registrar);
router.post("/api/auth/login", validar(loginSchema), ctrl.login);

export default router;
