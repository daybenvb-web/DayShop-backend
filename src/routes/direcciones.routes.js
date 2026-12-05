import express from "express";
import * as ctrl from "../controllers/direcciones.controllers.js";
import { validar } from "../middlewares/validar.js";
import auth from "../middlewares/auth.js";
import {
  direccionEnvioSchema,
  direccionEnvioActualizarSchema,
} from "../schemas/direcciones_envio.schema.js";

const router = express.Router();

router.get("/api/direcciones-envio", ctrl.listar);
router.get("/api/direcciones-envio/:id", ctrl.obtener);
router.post("/api/direcciones-envio", auth, validar(direccionEnvioSchema), ctrl.crear);
router.put(
  "/api/direcciones-envio/:id",
  auth,
  validar(direccionEnvioActualizarSchema),
  ctrl.actualizar
);
router.delete("/api/direcciones-envio/:id", auth, ctrl.eliminar);

export default router;
