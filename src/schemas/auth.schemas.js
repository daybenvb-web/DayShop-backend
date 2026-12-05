import { z } from "zod";

const loginSchema = z.object({
  correo: z.string().trim().email("Correo inválido").max(120),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

const registroSchema = z.object({
  nombre_completo: z.string().trim().min(3, "Mínimo 3 caracteres").max(120),
  correo: z.string().trim().email("Correo inválido").max(120),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  telefono: z.string().trim().max(20).optional().nullable(),
});

export { loginSchema, registroSchema };
