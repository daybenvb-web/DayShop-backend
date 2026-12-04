import { z } from "zod";

const direccionEnvioSchema = z.object({
  id_usuario: z.number().int().positive("Debe ser mayor a 0"),
  etiqueta: z.string().trim().max(50).optional().nullable(),
  direccion_linea: z.string().trim().min(3, "Mínimo 3 caracteres").max(200),
  referencia: z.string().trim().max(200).optional().nullable(),
  ciudad: z.string().trim().min(2, "Mínimo 2 caracteres").max(80),
  es_predeterminada: z.boolean().default(false),
});

const direccionEnvioActualizarSchema = z.object({
  etiqueta: z.string().trim().max(50).optional().nullable(),
  direccion_linea: z.string().trim().min(3, "Mínimo 3 caracteres").max(200).optional(),
  referencia: z.string().trim().max(200).optional().nullable(),
  ciudad: z.string().trim().min(2, "Mínimo 2 caracteres").max(80).optional(),
  es_predeterminada: z.boolean().optional(),
});

export { direccionEnvioSchema, direccionEnvioActualizarSchema };
