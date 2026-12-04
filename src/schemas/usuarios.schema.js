import { z } from "zod";

const usuarioSchema = z.object({
  nombre_completo: z.string().trim().min(3, "Mínimo 3 caracteres").max(120),
  correo: z.string().trim().email("Correo inválido").max(120),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  telefono: z.string().trim().max(20).optional().nullable(),
  rol: z.enum(["ADMIN", "CLIENTE"]).default("CLIENTE"),
});

const usuarioActualizarSchema = z.object({
  nombre_completo: z.string().trim().min(3, "Mínimo 3 caracteres").max(120).optional(),
  correo: z.string().trim().email("Correo inválido").max(120).optional(),
  password: z.string().min(6, "Mínimo 6 caracteres").optional(),
  telefono: z.string().trim().max(20).optional().nullable(),
  rol: z.enum(["ADMIN", "CLIENTE"]).optional(),
});

export { usuarioSchema, usuarioActualizarSchema };
