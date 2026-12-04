import express from "express";
import * as ctrl from "../controllers/categorias.controllers.js";
import { validar } from "../middlewares/validar.js";
import { categoriaSchema, categoriaActualizarSchema } from "../schemas/categorias.schema.js";

const router = express.Router();

router.get("/api/categorias", ctrl.listar);
router.get("/api/categorias/:id", ctrl.obtener);
router.post("/api/categorias", validar(categoriaSchema), ctrl.crear);
router.put("/api/categorias/:id", validar(categoriaActualizarSchema), ctrl.actualizar);
router.delete("/api/categorias/:id", ctrl.eliminar);

export default router;
