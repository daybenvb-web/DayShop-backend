import prisma from "../prisma.js";

const parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export const listar = async (req, res, next) => {
  try {
    // Paginación: page y limit (limit con tope máximo)
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 10);
    const skip = (page - 1) * limit;

    // Filtros: por relación (categoría) y por texto (nombre)
    const { id_categoria, nombre } = req.query;

    const where = {
      ...(id_categoria && { id_categoria: Number(id_categoria) }),
      ...(nombre && { nombre: { contains: nombre, mode: "insensitive" } }),
    };

    const [total, data] = await Promise.all([
      prisma.productos.count({ where }),
      prisma.productos.findMany({
        where,
        include: { categoria: true },
        orderBy: { id_producto: "asc" },
        skip,
        take: limit,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    res.json({
      data,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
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

    res.status(200).json(nuevo);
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
    res.status(204).send();
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(409).json({ error: "El producto tiene registros asociados" });
    }
    next(err);
  }
};
