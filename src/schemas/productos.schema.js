import { z } from "zod";

const productoSchema = z.object({
  id_categoria: z.number().int().positive().optional().nullable(),
  nombre: z.string().trim().min(3, "Mínimo 3 caracteres"),
  descripcion: z.string().trim().optional().nullable(),
  precio: z.number().positive("Debe ser mayor a 0"),
  stock: z.number().int().min(0).default(0),
  url_imagen: z.string().url("Debe ser una URL válida").optional().nullable(),
  disponible: z.boolean().default(true),
  fecha: z.coerce.date().optional(),
});

const productoActualizarSchema = z.object({
  id_categoria: z.number().int().positive().optional().nullable(),
  nombre: z.string().trim().min(3, "Mínimo 3 caracteres").optional(),
  descripcion: z.string().trim().optional().nullable(),
  precio: z.number().positive("Debe ser mayor a 0").optional(),
  stock: z.number().int().min(0).optional(),
  url_imagen: z.string().url("Debe ser una URL válida").optional().nullable(),
  disponible: z.boolean().optional(),
});

export { productoSchema, productoActualizarSchema };
