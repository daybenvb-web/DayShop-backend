import prisma from "../prisma.js";

const parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export const listar = async (req, res, next) => {
  try {
    const productos = await prisma.productos.findMany({
      orderBy: { id_producto: "asc" },
      include: { categoria: true },
    });
    res.json(productos);
  } catch (err) {
    next(err);
  }
};

export const obtener = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "El id debe ser un número válido" });
    }

    const producto = await prisma.productos.findUnique({
      where: { id_producto: id },
      include: { categoria: true },
    });

    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json(producto);
  } catch (err) {
    next(err);
  }
};

export const crear = async (req, res, next) => {
  try {
    const { nombre, precio } = req.body;

    if (!nombre || typeof nombre !== "string") {
      return res.status(400).json({ error: "El nombre es obligatorio" });
    }
    if (precio === undefined || isNaN(Number(precio))) {
      return res.status(400).json({ error: "El precio debe ser un número" });
    }

    const nuevo = await prisma.productos.create({
      data: {
        nombre,
        precio: Number(precio),
        descripcion: req.body.descripcion ?? null,
        id_categoria: req.body.id_categoria ?? null,
        stock: req.body.stock ?? 0,
        url_imagen: req.body.url_imagen ?? null,
        disponible: req.body.disponible ?? true,
      },
    });

    res.status(201).json(nuevo);
  } catch (err) {
    next(err);
  }
};

export const actualizar = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "El id debe ser un número válido" });
    }

    const existe = await prisma.productos.findUnique({
      where: { id_producto: id },
    });
    if (!existe) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    const data = {};
    if (req.body.nombre !== undefined) data.nombre = req.body.nombre;
    if (req.body.descripcion !== undefined) data.descripcion = req.body.descripcion;
    if (req.body.precio !== undefined) data.precio = Number(req.body.precio);
    if (req.body.stock !== undefined) data.stock = req.body.stock;
    if (req.body.url_imagen !== undefined) data.url_imagen = req.body.url_imagen;
    if (req.body.disponible !== undefined) data.disponible = req.body.disponible;
    if (req.body.id_categoria !== undefined) data.id_categoria = req.body.id_categoria;

    const actualizado = await prisma.productos.update({
      where: { id_producto: id },
      data,
    });

    res.json(actualizado);
  } catch (err) {
    next(err);
  }
};

export const eliminar = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "El id debe ser un número válido" });
    }

    const existe = await prisma.productos.findUnique({
      where: { id_producto: id },
    });
    if (!existe) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    await prisma.productos.delete({ where: { id_producto: id } });
    res.json({ mensaje: "Producto eliminado correctamente", id_producto: id });
  } catch (err) {
    next(err);
  }
};
