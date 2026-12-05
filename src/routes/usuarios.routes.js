import express from "express";
import * as ctrl from "../controllers/usuarios.controllers.js";
import { validar } from "../middlewares/validar.js";
import auth from "../middlewares/auth.js";
import { usuarioSchema, usuarioActualizarSchema } from "../schemas/usuarios.schema.js";

const router = express.Router();

router.get("/api/usuarios", ctrl.listar);
router.get("/api/usuarios/:id", ctrl.obtener);
router.post("/api/usuarios", auth, validar(usuarioSchema), ctrl.crear);
router.put("/api/usuarios/:id", auth, validar(usuarioActualizarSchema), ctrl.actualizar);
router.delete("/api/usuarios/:id", auth, ctrl.eliminar);

export default router;
