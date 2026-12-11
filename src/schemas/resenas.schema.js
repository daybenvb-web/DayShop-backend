// Tarea: esquema Zod para el CRUD del recurso "resenas"
import { z } from "zod";

// Validación para crear una reseña
const resenaSchema = z.object({
  id_usuario: z.number().int().positive("Debe ser mayor a 0"),
  id_producto: z.number().int().positive("Debe ser mayor a 0"),
  calificacion: z.number().int().min(1, "Mínimo 1").max(5, "Máximo 5"),
  comentario: z.string().trim().max(1000, "Máximo 1000 caracteres").optional().nullable(),
});

// Validación para actualizar una reseña (campos opcionales)
const resenaActualizarSchema = z.object({
  calificacion: z.number().int().min(1, "Mínimo 1").max(5, "Máximo 5").optional(),
  comentario: z.string().trim().max(1000, "Máximo 1000 caracteres").optional().nullable(),
});

export { resenaSchema, resenaActualizarSchema };
