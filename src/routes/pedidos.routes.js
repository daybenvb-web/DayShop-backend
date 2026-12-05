import express from "express";
import * as ctrl from "../controllers/pedidos.controllers.js";
import { validar } from "../middlewares/validar.js";
import auth from "../middlewares/auth.js";
import { pedidoSchema, pedidoActualizarSchema } from "../schemas/pedidos.schema.js";

const router = express.Router();

router.get("/api/pedidos", ctrl.listar);
router.get("/api/pedidos/:id", ctrl.obtener);
router.post("/api/pedidos", auth, validar(pedidoSchema), ctrl.crear);
router.put("/api/pedidos/:id", auth, validar(pedidoActualizarSchema), ctrl.actualizar);
router.delete("/api/pedidos/:id", auth, ctrl.eliminar);

export default router;
