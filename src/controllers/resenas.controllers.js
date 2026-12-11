// Tarea: CRUD del recurso "resenas" (dos relaciones 1:N con usuarios y productos)
import prisma from "../prisma.js";

// Relaciones que se incluyen al leer una reseña
const includeResena = {
  usuario: { select: { id_usuario: true, nombre_completo: true } },
  producto: { select: { id_producto: true, nombre: true, precio: true } },
};

export const crear = async (req, res, next) => {
  try {
    const { id_usuario, id_producto } = req.body;

    // Tarea: validar que los ids relacionados existan
    const [usuario, producto] = await Promise.all([
      prisma.usuarios.findUnique({ where: { id_usuario: Number(id_usuario) } }),
      prisma.productos.findUnique({ where: { id_producto: Number(id_producto) } }),
    ]);

    // Tarea: si un id relacionado no existe, responder 400
    if (!usuario || !producto) {
      return res.status(400).json({
        error: "El id relacionado no existe: id_usuario o id_producto inválido",
      });
    }

    // Evitar reseñas duplicadas del mismo usuario al mismo producto
    const existente = await prisma.resenas.findFirst({
      where: {
        id_usuario: Number(id_usuario),
        id_producto: Number(id_producto),
      },
    });
    if (existente) {
      return res.status(400).json({
        error: "Ya existe una reseña de este usuario para este producto",
      });
    }

    const nueva = await prisma.resenas.create({
      data: {
        id_usuario: Number(id_usuario),
        id_producto: Number(id_producto),
        calificacion: req.body.calificacion,
        comentario: req.body.comentario ?? null,
      },
      include: includeResena,
    });

    res.status(201).json(nueva);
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

    const existe = await prisma.resenas.findUnique({ where: { id_resena: id } });
    if (!existe) {
      return res.status(404).json({ error: "Reseña no encontrada" });
    }

    const data = {};
    if (req.body.calificacion !== undefined) data.calificacion = req.body.calificacion;
    if (req.body.comentario !== undefined) data.comentario = req.body.comentario;

    const actualizada = await prisma.resenas.update({
      where: { id_resena: id },
      data,
      include: includeResena,
    });

    res.json(actualizada);
  } catch (err) {
    next(err);
  }
};

export const listar = async (req, res, next) => {
  try {
    const resenas = await prisma.resenas.findMany({
      orderBy: { id_resena: "asc" },
      include: includeResena,
    });
    res.json(resenas);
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

    const resena = await prisma.resenas.findUnique({
      where: { id_resena: id },
      include: includeResena,
    });
    if (!resena) {
      return res.status(404).json({ error: "Reseña no encontrada" });
    }

    res.json(resena);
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

    const existe = await prisma.resenas.findUnique({ where: { id_resena: id } });
    if (!existe) {
      return res.status(404).json({ error: "Reseña no encontrada" });
    }

    await prisma.resenas.delete({ where: { id_resena: id } });
    res.json({ mensaje: "Reseña eliminada correctamente", id_resena: id });
  } catch (err) {
    next(err);
  }
};
