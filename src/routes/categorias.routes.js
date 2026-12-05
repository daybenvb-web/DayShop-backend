import express from "express";
import * as ctrl from "../controllers/categorias.controllers.js";
import { validar } from "../middlewares/validar.js";
import auth from "../middlewares/auth.js";
import { categoriaSchema, categoriaActualizarSchema } from "../schemas/categorias.schema.js";

const router = express.Router();

router.get("/api/categorias", ctrl.listar);
router.get("/api/categorias/:id", ctrl.obtener);
router.post("/api/categorias", auth, validar(categoriaSchema), ctrl.crear);
router.put("/api/categorias/:id", auth, validar(categoriaActualizarSchema), ctrl.actualizar);
router.delete("/api/categorias/:id", auth, ctrl.eliminar);

export default router;
