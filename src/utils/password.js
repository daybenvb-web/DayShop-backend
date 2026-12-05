import crypto from "node:crypto";

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, almacenado) {
  if (typeof almacenado !== "string") return false;
  const [salt, hash] = almacenado.split(":");
  if (!salt || !hash) return false;
  const hashGuardado = Buffer.from(hash, "hex");
  const hashCalculado = crypto.scryptSync(password, salt, hashGuardado.length);
  return (
    hashGuardado.length === hashCalculado.length &&
    crypto.timingSafeEqual(hashGuardado, hashCalculado)
  );
}
