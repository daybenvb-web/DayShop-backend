import express from "express";
import * as ctrl from "../controllers/pedidos.controllers.js";
import { validar } from "../middlewares/validar.js";
import auth from "../middlewares/auth.js";
import permitir from "../middlewares/permitir.js";
import { pedidoSchema, pedidoActualizarSchema } from "../schemas/pedidos.schema.js";

const router = express.Router();

router.get("/api/pedidos", ctrl.listar);
router.get("/api/pedidos/:id", ctrl.obtener);
router.post("/api/pedidos", auth, permitir("ADMIN", "CLIENTE"), validar(pedidoSchema), ctrl.crear);
router.put("/api/pedidos/:id", auth, permitir("ADMIN"), validar(pedidoActualizarSchema), ctrl.actualizar);
router.delete("/api/pedidos/:id", auth, permitir("ADMIN"), ctrl.eliminar);

export default router;
