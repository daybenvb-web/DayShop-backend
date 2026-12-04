import { z } from "zod";

const carritoItemSchema = z.object({
  id_usuario: z.number().int().positive("Debe ser mayor a 0"),
  id_producto: z.number().int().positive("Debe ser mayor a 0"),
  cantidad: z.number().int().min(1, "Debe ser mayor a 0").default(1),
});

const carritoItemActualizarSchema = z.object({
  id_producto: z.number().int().positive("Debe ser mayor a 0").optional(),
  cantidad: z.number().int().min(1, "Debe ser mayor a 0").optional(),
});

export { carritoItemSchema, carritoItemActualizarSchema };
