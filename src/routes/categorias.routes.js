import express from "express";
import * as ctrl from "../controllers/categorias.controllers.js";
import { validar } from "../middlewares/validar.js";
import auth from "../middlewares/auth.js";
import permitir from "../middlewares/permitir.js";
import { categoriaSchema, categoriaActualizarSchema } from "../schemas/categorias.schema.js";

const router = express.Router();

router.get("/api/categorias", ctrl.listar);
router.get("/api/categorias/:id", ctrl.obtener);
router.post("/api/categorias", auth, permitir("ADMIN"), validar(categoriaSchema), ctrl.crear);
router.put("/api/categorias/:id", auth, permitir("ADMIN"), validar(categoriaActualizarSchema), ctrl.actualizar);
router.delete("/api/categorias/:id", auth, permitir("ADMIN"), ctrl.eliminar);

export default router;
