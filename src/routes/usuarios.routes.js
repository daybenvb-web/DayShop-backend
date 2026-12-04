import express from "express";
import * as ctrl from "../controllers/usuarios.controllers.js";
import { validar } from "../middlewares/validar.js";
import { usuarioSchema, usuarioActualizarSchema } from "../schemas/usuarios.schema.js";

const router = express.Router();

router.get("/api/usuarios", ctrl.listar);
router.get("/api/usuarios/:id", ctrl.obtener);
router.post("/api/usuarios", validar(usuarioSchema), ctrl.crear);
router.put("/api/usuarios/:id", validar(usuarioActualizarSchema), ctrl.actualizar);
router.delete("/api/usuarios/:id", ctrl.eliminar);

export default router;
