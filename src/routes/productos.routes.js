import express from "express";
import * as ctrl from "../controllers/productos.controllers.js";
import { validar } from "../middlewares/validar.js";
import { productoSchema, productoActualizarSchema } from "../schemas/productos.schema.js";

const router = express.Router();

router.get("/api/productos", ctrl.listar);
router.get("/api/productos/:id", ctrl.obtener);
router.post("/api/productos", validar(productoSchema), ctrl.crear);
router.put("/api/productos/:id", validar(productoActualizarSchema), ctrl.actualizar);
router.delete("/api/productos/:id", ctrl.eliminar);

export default router;
