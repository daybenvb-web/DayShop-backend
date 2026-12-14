import prisma from "../prisma.js";
import { paginar, metaPaginacion, enteroPositivo } from "../utils/pagination.js";

export const crear = async (req, res, next) => {
  try {
    const { id_usuario, id_producto } = req.body;

    if (!id_usuario) {
      return res.status(400).json({ error: "El id_usuario es obligatorio" });
    }
    if (!id_producto) {
      return res.status(400).json({ error: "El id_producto es obligatorio" });
    }

    const cantidad = req.body.cantidad ?? 1;
    if (!Number.isInteger(cantidad) || cantidad < 1) {
      return res.status(400).json({ error: "La cantidad debe ser un entero mayor a 0" });
    }

    const [usuario, producto] = await Promise.all([
      prisma.usuarios.findUnique({ where: { id_usuario: Number(id_usuario) } }),
      prisma.productos.findUnique({ where: { id_producto: Number(id_producto) } }),
    ]);

    if (!usuario) {
      return res.status(404).json({ error: "El usuario no existe" });
    }
    if (!producto) {
      return res.status(404).json({ error: "El producto no existe" });
    }

    const nuevo = await prisma.carrito_items.create({
      data: {
        id_usuario: Number(id_usuario),
        id_producto: Number(id_producto),
        cantidad,
      },
    });

    res.status(201).json(nuevo);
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

    const existe = await prisma.carrito_items.findUnique({ where: { id_item: id } });
    if (!existe) {
      return res.status(404).json({ error: "Item del carrito no encontrado" });
    }

    const data = {};
    if (req.body.cantidad !== undefined) {
      const cantidad = Number(req.body.cantidad);
      if (!Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({ error: "La cantidad debe ser un entero mayor a 0" });
      }
      data.cantidad = cantidad;
    }
    if (req.body.id_producto !== undefined) {
      const producto = await prisma.productos.findUnique({
        where: { id_producto: Number(req.body.id_producto) },
      });
      if (!producto) {
        return res.status(404).json({ error: "El producto no existe" });
      }
      data.id_producto = producto.id_producto;
    }

    const actualizado = await prisma.carrito_items.update({
      where: { id_item: id },
      data,
    });

    res.json(actualizado);
  } catch (err) {
    next(err);
  }
};

export const listar = async (req, res, next) => {
  try {
    const { page, limit, skip } = paginar(req.query);
    const { id_usuario, id_producto } = req.query;
    const usuarioId = enteroPositivo(id_usuario);
    const productoId = enteroPositivo(id_producto);

    const where = {
      ...(usuarioId && { id_usuario: usuarioId }),
      ...(productoId && { id_producto: productoId }),
    };

    const [total, data] = await Promise.all([
      prisma.carrito_items.count({ where }),
      prisma.carrito_items.findMany({
        where,
        orderBy: { id_item: "asc" },
        include: {
          producto: { select: { id_producto: true, nombre: true, precio: true } },
          usuario: { select: { id_usuario: true, nombre_completo: true } },
        },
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

    const item = await prisma.carrito_items.findUnique({
      where: { id_item: id },
      include: {
        producto: { select: { id_producto: true, nombre: true, precio: true } },
        usuario: { select: { id_usuario: true, nombre_completo: true } },
      },
    });
    if (!item) {
      return res.status(404).json({ error: "Item del carrito no encontrado" });
    }

    res.json(item);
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

    const existe = await prisma.carrito_items.findUnique({ where: { id_item: id } });
    if (!existe) {
      return res.status(404).json({ error: "Item del carrito no encontrado" });
    }

    await prisma.carrito_items.delete({ where: { id_item: id } });
    res.json({ mensaje: "Item del carrito eliminado correctamente", id_item: id });
  } catch (err) {
    next(err);
  }
};
