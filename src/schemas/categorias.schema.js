import { z } from "zod";

const categoriaSchema = z.object({
  nombre: z.string().trim().min(3, "Mínimo 3 caracteres").max(80),
  descripcion: z.string().trim().optional().nullable(),
  activa: z.boolean().default(true),
});

const categoriaActualizarSchema = z.object({
  nombre: z.string().trim().min(3, "Mínimo 3 caracteres").max(80).optional(),
  descripcion: z.string().trim().optional().nullable(),
  activa: z.boolean().optional(),
});

export { categoriaSchema, categoriaActualizarSchema };
