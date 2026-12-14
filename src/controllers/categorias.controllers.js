import prisma from "../prisma.js";
import { paginar, metaPaginacion, textoBusqueda } from "../utils/pagination.js";

export const crear = async (req, res, next) => {
  try {
    const { nombre } = req.body;

    if (!nombre || typeof nombre !== "string") {
      return res.status(400).json({ error: "El nombre es obligatorio" });
    }

    const existe = await prisma.categorias.findUnique({ where: { nombre } });
    if (existe) {
      return res.status(400).json({ error: "Ya existe una categoría con ese nombre" });
    }

    const nueva = await prisma.categorias.create({
      data: {
        nombre,
        descripcion: req.body.descripcion ?? null,
        activa: req.body.activa ?? true,
      },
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

    const existe = await prisma.categorias.findUnique({ where: { id_categoria: id } });
    if (!existe) {
      return res.status(404).json({ error: "Categoría no encontrada" });
    }

    const data = {};
    if (req.body.nombre !== undefined) {
      if (!req.body.nombre || typeof req.body.nombre !== "string") {
        return res.status(400).json({ error: "El nombre debe ser un texto válido" });
      }
      const duplicado = await prisma.categorias.findFirst({
        where: { nombre: req.body.nombre, id_categoria: { not: id } },
      });
      if (duplicado) {
        return res.status(400).json({ error: "Ya existe una categoría con ese nombre" });
      }
      data.nombre = req.body.nombre;
    }
    if (req.body.descripcion !== undefined) data.descripcion = req.body.descripcion;
    if (req.body.activa !== undefined) data.activa = req.body.activa;

    const actualizada = await prisma.categorias.update({
      where: { id_categoria: id },
      data,
    });

    res.json(actualizada);
  } catch (err) {
    next(err);
  }
};

export const listar = async (req, res, next) => {
  try {
    const { page, limit, skip } = paginar(req.query);
    const { nombre, activa } = req.query;
    const busqueda = textoBusqueda(nombre);

    const where = {
      ...(busqueda && { nombre: { contains: busqueda, mode: "insensitive" } }),
      ...((activa === "true" || activa === "false") && {
        activa: activa === "true",
      }),
    };

    const [total, data] = await Promise.all([
      prisma.categorias.count({ where }),
      prisma.categorias.findMany({
        where,
        orderBy: { id_categoria: "asc" },
        include: { _count: { select: { productos: true } } },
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

    const categoria = await prisma.categorias.findUnique({
      where: { id_categoria: id },
      include: { _count: { select: { productos: true } } },
    });
    if (!categoria) {
      return res.status(404).json({ error: "Categoría no encontrada" });
    }

    res.json(categoria);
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

    const existe = await prisma.categorias.findUnique({ where: { id_categoria: id } });
    if (!existe) {
      return res.status(404).json({ error: "Categoría no encontrada" });
    }

    const productos = await prisma.productos.count({ where: { id_categoria: id } });
    if (productos > 0) {
      return res.status(400).json({
        error: "No se puede eliminar la categoría porque tiene productos asociados",
      });
    }

    await prisma.categorias.delete({ where: { id_categoria: id } });
    res.json({ mensaje: "Categoría eliminada correctamente", id_categoria: id });
  } catch (err) {
    next(err);
  }
};
