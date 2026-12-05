import jwt from "jsonwebtoken";
import prisma from "../prisma.js";
import { hashPassword, verifyPassword } from "../utils/password.js";

export const registrar = async (req, res, next) => {
  try {
    const { nombre_completo, correo, password, telefono } = req.body;

    const existe = await prisma.usuarios.findUnique({ where: { correo } });
    if (existe) {
      return res.status(409).json({ error: "El correo ya está registrado" });
    }

    const usuario = await prisma.usuarios.create({
      data: {
        nombre_completo,
        correo,
        password_hash: hashPassword(password),
        telefono: telefono ?? null,
        rol: "CLIENTE",
      },
    });

    const { password_hash, ...datos } = usuario;
    res.status(201).json(datos);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ error: "El correo ya está registrado" });
    }
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { correo, password } = req.body;

    const usuario = await prisma.usuarios.findUnique({ where: { correo } });
    if (!usuario || !verifyPassword(password, usuario.password_hash)) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const token = jwt.sign(
      { id: usuario.id_usuario, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.json({
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre_completo: usuario.nombre_completo,
        correo: usuario.correo,
        rol: usuario.rol,
      },
    });
  } catch (err) {
    next(err);
  }
};
