import express from "express";
import * as ctrl from "../controllers/direcciones.controllers.js";
import { validar } from "../middlewares/validar.js";
import {
  direccionEnvioSchema,
  direccionEnvioActualizarSchema,
} from "../schemas/direcciones_envio.schema.js";

const router = express.Router();

router.get("/api/direcciones-envio", ctrl.listar);
router.get("/api/direcciones-envio/:id", ctrl.obtener);
router.post("/api/direcciones-envio", validar(direccionEnvioSchema), ctrl.crear);
router.put(
  "/api/direcciones-envio/:id",
  validar(direccionEnvioActualizarSchema),
  ctrl.actualizar
);
router.delete("/api/direcciones-envio/:id", ctrl.eliminar);

export default router;
