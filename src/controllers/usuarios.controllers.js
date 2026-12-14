import prisma from "../prisma.js";
import { hashPassword } from "../utils/password.js";
import { paginar, metaPaginacion, textoBusqueda } from "../utils/pagination.js";

export const crear = async (req, res, next) => {
  try {
    const { nombre_completo, correo, password } = req.body;

    if (!nombre_completo || typeof nombre_completo !== "string") {
      return res.status(400).json({ error: "El nombre_completo es obligatorio" });
    }
    if (!correo || typeof correo !== "string") {
      return res.status(400).json({ error: "El correo es obligatorio" });
    }
    if (!password || typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres" });
    }

    const existe = await prisma.usuarios.findUnique({ where: { correo } });
    if (existe) {
      return res.status(400).json({ error: "Ya existe un usuario con ese correo" });
    }

    const usuario = await prisma.usuarios.create({
      data: {
        nombre_completo,
        correo,
        password_hash: hashPassword(password),
        telefono: req.body.telefono ?? null,
        rol: req.body.rol ?? "CLIENTE",
      },
    });

    const { password_hash, ...sinPassword } = usuario;
    res.status(201).json(sinPassword);
  } catch (err) {
    next(err);
  }
};

export const actualizar = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "El id debe ser un número válido" });
    }

    const existe = await prisma.usuarios.findUnique({ where: { id_usuario: id } });
    if (!existe) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    const data = {};
    if (req.body.nombre_completo !== undefined) {
      if (!req.body.nombre_completo || typeof req.body.nombre_completo !== "string") {
        return res.status(400).json({ error: "El nombre_completo debe ser un texto válido" });
      }
      data.nombre_completo = req.body.nombre_completo;
    }
    if (req.body.correo !== undefined) {
      if (!req.body.correo || typeof req.body.correo !== "string") {
        return res.status(400).json({ error: "El correo debe ser un texto válido" });
      }
      const duplicado = await prisma.usuarios.findFirst({
        where: { correo: req.body.correo, id_usuario: { not: id } },
      });
      if (duplicado) {
        return res.status(400).json({ error: "Ya existe un usuario con ese correo" });
      }
      data.correo = req.body.correo;
    }
    if (req.body.password !== undefined) {
      if (typeof req.body.password !== "string" || req.body.password.length < 6) {
        return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres" });
      }
      data.password_hash = hashPassword(req.body.password);
    }
    if (req.body.telefono !== undefined) data.telefono = req.body.telefono;
    if (req.body.rol !== undefined) data.rol = req.body.rol;

    const usuario = await prisma.usuarios.update({
      where: { id_usuario: id },
      data,
    });

    const { password_hash, ...sinPassword } = usuario;
    res.json(sinPassword);
  } catch (err) {
    next(err);
  }
};

const camposPublicos = {
  id_usuario: true,
  nombre_completo: true,
  correo: true,
  telefono: true,
  rol: true,
  fecha_registro: true,
};

export const listar = async (req, res, next) => {
  try {
    const { page, limit, skip } = paginar(req.query);
    const { rol, correo, nombre_completo } = req.query;
    const busquedaCorreo = textoBusqueda(correo);
    const busquedaNombre = textoBusqueda(nombre_completo);

    const where = {
      ...(rol && { rol: String(rol).toUpperCase() }),
      ...(busquedaCorreo && {
        correo: { contains: busquedaCorreo, mode: "insensitive" },
      }),
      ...(busquedaNombre && {
        nombre_completo: { contains: busquedaNombre, mode: "insensitive" },
      }),
    };

    const [total, data] = await Promise.all([
      prisma.usuarios.count({ where }),
      prisma.usuarios.findMany({
        where,
        orderBy: { id_usuario: "asc" },
        select: camposPublicos,
        skip,
        take: limit,
      }),
    ]);

    res.json({ data, meta: metaPaginacion(page, limit, total) });
  } catch (err) {
    next(err);
  }
};

export const obtener = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "El id debe ser un número válido" });
    }

    const usuario = await prisma.usuarios.findUnique({
      where: { id_usuario: id },
      select: camposPublicos,
    });
    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json(usuario);
  } catch (err) {
    next(err);
  }
};

export const eliminar = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "El id debe ser un número válido" });
    }

    const existe = await prisma.usuarios.findUnique({ where: { id_usuario: id } });
    if (!existe) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    const [direcciones, carrito, pedidos] = await Promise.all([
      prisma.direcciones_envio.count({ where: { id_usuario: id } }),
      prisma.carrito_items.count({ where: { id_usuario: id } }),
      prisma.pedidos.count({ where: { id_usuario: id } }),
    ]);

    if (direcciones + carrito + pedidos > 0) {
      return res.status(400).json({
        error: "No se puede eliminar el usuario porque tiene direcciones, carrito o pedidos asociados",
      });
    }

    await prisma.usuarios.delete({ where: { id_usuario: id } });
    res.json({ mensaje: "Usuario eliminado correctamente", id_usuario: id });
  } catch (err) {
    next(err);
  }
};
