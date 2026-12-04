import express from "express";
import * as ctrl from "../controllers/carrito.controllers.js";
import { validar } from "../middlewares/validar.js";
import {
  carritoItemSchema,
  carritoItemActualizarSchema,
} from "../schemas/carrito_items.schema.js";

const router = express.Router();

router.get("/api/carrito-items", ctrl.listar);
router.get("/api/carrito-items/:id", ctrl.obtener);
router.post("/api/carrito-items", validar(carritoItemSchema), ctrl.crear);
router.put(
  "/api/carrito-items/:id",
  validar(carritoItemActualizarSchema),
  ctrl.actualizar
);
router.delete("/api/carrito-items/:id", ctrl.eliminar);

export default router;
