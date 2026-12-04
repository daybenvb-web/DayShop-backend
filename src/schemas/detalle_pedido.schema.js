import { z } from "zod";

const detallePedidoSchema = z.object({
  id_pedido: z.number().int().positive("Debe ser mayor a 0"),
  id_producto: z.number().int().positive("Debe ser mayor a 0"),
  cantidad: z.number().int().min(1, "Debe ser mayor a 0"),
  precio_unitario: z.number().positive("Debe ser mayor a 0"),
});

const detallePedidoActualizarSchema = z.object({
  id_producto: z.number().int().positive("Debe ser mayor a 0").optional(),
  cantidad: z.number().int().min(1, "Debe ser mayor a 0").optional(),
  precio_unitario: z.number().positive("Debe ser mayor a 0").optional(),
});

export { detallePedidoSchema, detallePedidoActualizarSchema };
