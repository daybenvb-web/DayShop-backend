import express from "express";
import * as ctrl from "../controllers/direcciones.controllers.js";
import { validar } from "../middlewares/validar.js";
import auth from "../middlewares/auth.js";
import permitir from "../middlewares/permitir.js";
import {
  direccionEnvioSchema,
  direccionEnvioActualizarSchema,
} from "../schemas/direcciones_envio.schema.js";

const router = express.Router();

router.get("/api/direcciones-envio", ctrl.listar);
router.get("/api/direcciones-envio/:id", ctrl.obtener);
router.post("/api/direcciones-envio", auth, permitir("ADMIN", "CLIENTE"), validar(direccionEnvioSchema), ctrl.crear);
router.put(
  "/api/direcciones-envio/:id",
  auth,
  permitir("ADMIN", "CLIENTE"),
  validar(direccionEnvioActualizarSchema),
  ctrl.actualizar
);
router.delete("/api/direcciones-envio/:id", auth, permitir("ADMIN", "CLIENTE"), ctrl.eliminar);

export default router;
