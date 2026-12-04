import { z } from "zod";

const itemPedidoSchema = z.object({
  id_producto: z.number().int().positive("Debe ser mayor a 0"),
  cantidad: z.number().int().min(1, "Debe ser mayor a 0"),
});

const pedidoSchema = z.object({
  id_usuario: z.number().int().positive("Debe ser mayor a 0"),
  id_direccion: z.number().int().positive("Debe ser mayor a 0"),
  items: z.array(itemPedidoSchema).min(1, "Debes enviar al menos un item"),
  costo_envio: z.number().min(0, "Debe ser mayor o igual a 0").default(0),
  estado: z
    .enum(["PENDIENTE", "PAGADO", "ENVIADO", "ENTREGADO", "CANCELADO"])
    .default("PENDIENTE"),
});

const pedidoActualizarSchema = z.object({
  id_direccion: z.number().int().positive("Debe ser mayor a 0").optional(),
  items: z.array(itemPedidoSchema).min(1, "Debes enviar al menos un item").optional(),
  costo_envio: z.number().min(0, "Debe ser mayor o igual a 0").optional(),
  estado: z.enum(["PENDIENTE", "PAGADO", "ENVIADO", "ENTREGADO", "CANCELADO"]).optional(),
});

export { itemPedidoSchema, pedidoSchema, pedidoActualizarSchema };
