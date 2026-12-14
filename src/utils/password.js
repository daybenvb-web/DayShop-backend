import crypto from "node:crypto";
import bcrypt from "bcryptjs";

const BCRYPT_ROUNDS = 10;

export function hashPassword(password) {
  return bcrypt.hashSync(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password, almacenado) {
  if (typeof almacenado !== "string" || almacenado.length === 0) return false;

  // Formato bcrypt: $2a$, $2b$ o $2y$
  if (almacenado.startsWith("$2")) {
    try {
      return bcrypt.compareSync(password, almacenado);
    } catch {
      return false;
    }
  }

  // Compatibilidad con hashes antiguos salt:hash generados con scrypt
  const [salt, hash] = almacenado.split(":");
  if (!salt || !hash) return false;
  const hashGuardado = Buffer.from(hash, "hex");
  const hashCalculado = crypto.scryptSync(password, salt, hashGuardado.length);
  return (
    hashGuardado.length === hashCalculado.length &&
    crypto.timingSafeEqual(hashGuardado, hashCalculado)
  );
}
