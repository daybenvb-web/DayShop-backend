import express from "express";
import * as ctrl from "../controllers/productos.controllers.js";
import { validar } from "../middlewares/validar.js";
import auth from "../middlewares/auth.js";
import permitir from "../middlewares/permitir.js";
import { productoSchema, productoActualizarSchema } from "../schemas/productos.schema.js";

const router = express.Router();

router.get("/api/productos", ctrl.listar);
router.get("/api/productos/:id", ctrl.obtener);
router.post("/api/productos", auth, permitir("ADMIN"), validar(productoSchema), ctrl.crear);
router.put("/api/productos/:id", auth, permitir("ADMIN"), validar(productoActualizarSchema), ctrl.actualizar);
router.delete("/api/productos/:id", auth, permitir("ADMIN"), ctrl.eliminar);

export default router;
