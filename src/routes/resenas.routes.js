// Tarea: rutas del CRUD del recurso "resenas"
import express from "express";
import * as ctrl from "../controllers/resenas.controllers.js";
import { validar } from "../middlewares/validar.js";
import auth from "../middlewares/auth.js";
import permitir from "../middlewares/permitir.js";
import { resenaSchema, resenaActualizarSchema } from "../schemas/resenas.schema.js";

const router = express.Router();

// GET públicos
router.get("/api/resenas", ctrl.listar);
router.get("/api/resenas/:id", ctrl.obtener);
// POST/PUT/DELETE protegidos con auth y validados con Zod
router.post("/api/resenas", auth, permitir("ADMIN", "CLIENTE"), validar(resenaSchema), ctrl.crear);
router.put("/api/resenas/:id", auth, permitir("ADMIN", "CLIENTE"), validar(resenaActualizarSchema), ctrl.actualizar);
router.delete("/api/resenas/:id", auth, permitir("ADMIN", "CLIENTE"), ctrl.eliminar);

export default router;
