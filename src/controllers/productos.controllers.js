import prisma from "../prisma.js";
import {
  paginar,
  metaPaginacion,
  enteroPositivo,
  textoBusqueda,
} from "../utils/pagination.js";

const parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export const listar = async (req, res, next) => {
  try {
    const { page, limit, skip } = paginar(req.query);
    const { id_categoria, nombre, disponible } = req.query;

    const categoriaId = enteroPositivo(id_categoria);
    const busqueda = textoBusqueda(nombre);

    const where = {
      ...(categoriaId && { id_categoria: categoriaId }),
      ...(busqueda && { nombre: { contains: busqueda, mode: "insensitive" } }),
      ...((disponible === "true" || disponible === "false") && {
        disponible: disponible === "true",
      }),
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

    res.json({ data, meta: metaPaginacion(page, limit, total) });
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
      return res.status(400).json({ error: "El producto tiene registros asociados" });
    }
    next(err);
  }
};
