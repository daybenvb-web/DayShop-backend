import prisma from "../prisma.js";
import {
  paginar,
  metaPaginacion,
  enteroPositivo,
  textoBusqueda,
} from "../utils/pagination.js";

export const crear = async (req, res, next) => {
  try {
    const { id_usuario, id_direccion, items } = req.body;

    if (!id_usuario) {
      return res.status(400).json({ error: "El id_usuario es obligatorio" });
    }
    if (!id_direccion) {
      return res.status(400).json({ error: "El id_direccion es obligatorio" });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Debes enviar al menos un item" });
    }

    const [usuario, direccion] = await Promise.all([
      prisma.usuarios.findUnique({ where: { id_usuario: Number(id_usuario) } }),
      prisma.direcciones_envio.findUnique({ where: { id_direccion: Number(id_direccion) } }),
    ]);

    if (!usuario) {
      return res.status(404).json({ error: "El usuario no existe" });
    }
    if (!direccion) {
      return res.status(404).json({ error: "La dirección no existe" });
    }

    const idsProductos = items.map((item) => Number(item.id_producto));
    const productos = await prisma.productos.findMany({
      where: { id_producto: { in: idsProductos } },
    });

    const mapa = new Map(productos.map((p) => [p.id_producto, p]));

    let subtotal = 0;
    const detalle = items.map((item) => {
      const producto = mapa.get(Number(item.id_producto));
      if (!producto) {
        throw Object.assign(new Error(`El producto ${item.id_producto} no existe`), {
          status: 404,
        });
      }
      const cantidad = Number(item.cantidad);
      if (!Number.isInteger(cantidad) || cantidad < 1) {
        throw Object.assign(new Error("La cantidad de cada item debe ser un entero mayor a 0"), {
          status: 400,
        });
      }
      subtotal += Number(producto.precio) * cantidad;
      return {
        id_producto: producto.id_producto,
        cantidad,
        precio_unitario: producto.precio,
      };
    });

    const costoEnvio = Number(req.body.costo_envio ?? 0);
    const total = subtotal + costoEnvio;

    const pedido = await prisma.pedidos.create({
      data: {
        id_usuario: Number(id_usuario),
        id_direccion: Number(id_direccion),
        subtotal,
        costo_envio: costoEnvio,
        total,
        estado: req.body.estado ?? "PENDIENTE",
        detalle_pedido: { create: detalle },
      },
      include: { detalle_pedido: true },
    });

    res.status(201).json(pedido);
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    next(err);
  }
};

export const actualizar = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "El id debe ser un número válido" });
    }

    const existe = await prisma.pedidos.findUnique({
      where: { id_pedido: id },
      include: { detalle_pedido: true },
    });
    if (!existe) {
      return res.status(404).json({ error: "Pedido no encontrado" });
    }

    const data = {};
    if (req.body.estado !== undefined) data.estado = req.body.estado;
    if (req.body.id_direccion !== undefined) {
      const direccion = await prisma.direcciones_envio.findUnique({
        where: { id_direccion: Number(req.body.id_direccion) },
      });
      if (!direccion) {
        return res.status(404).json({ error: "La dirección no existe" });
      }
      data.id_direccion = direccion.id_direccion;
    }

    const costoEnvio =
      req.body.costo_envio !== undefined ? Number(req.body.costo_envio) : Number(existe.costo_envio);
    if (isNaN(costoEnvio) || costoEnvio < 0) {
      return res.status(400).json({ error: "El costo_envio debe ser un número mayor o igual a 0" });
    }
    data.costo_envio = costoEnvio;

    let detalle = null;
    let subtotal = Number(existe.subtotal);

    if (req.body.items !== undefined) {
      if (!Array.isArray(req.body.items) || req.body.items.length === 0) {
        return res.status(400).json({ error: "Debes enviar al menos un item" });
      }

      const idsProductos = req.body.items.map((item) => Number(item.id_producto));
      const productos = await prisma.productos.findMany({
        where: { id_producto: { in: idsProductos } },
      });
      const mapa = new Map(productos.map((p) => [p.id_producto, p]));

      subtotal = 0;
      detalle = req.body.items.map((item) => {
        const producto = mapa.get(Number(item.id_producto));
        if (!producto) {
          throw Object.assign(new Error(`El producto ${item.id_producto} no existe`), {
            status: 404,
          });
        }
        const cantidad = Number(item.cantidad);
        if (!Number.isInteger(cantidad) || cantidad < 1) {
          throw Object.assign(
            new Error("La cantidad de cada item debe ser un entero mayor a 0"),
            { status: 400 }
          );
        }
        subtotal += Number(producto.precio) * cantidad;
        return {
          id_producto: producto.id_producto,
          cantidad,
          precio_unitario: producto.precio,
        };
      });
    }

    data.subtotal = subtotal;
    data.total = subtotal + costoEnvio;

    const pedido = await prisma.$transaction(async (tx) => {
      if (detalle) {
        await tx.detalle_pedido.deleteMany({ where: { id_pedido: id } });
        await tx.detalle_pedido.createMany({
          data: detalle.map((item) => ({ ...item, id_pedido: id })),
        });
      }

      return tx.pedidos.update({
        where: { id_pedido: id },
        data,
        include: { detalle_pedido: true },
      });
    });

    res.json(pedido);
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    next(err);
  }
};

const includePedido = {
  detalle_pedido: true,
  direccion: true,
  usuario: { select: { id_usuario: true, nombre_completo: true, correo: true } },
};

export const listar = async (req, res, next) => {
  try {
    const { page, limit, skip } = paginar(req.query);
    const { id_usuario, estado } = req.query;
    const usuarioId = enteroPositivo(id_usuario);
    const estadoPedido = textoBusqueda(estado);

    const where = {
      ...(usuarioId && { id_usuario: usuarioId }),
      ...(estadoPedido && { estado: estadoPedido.toUpperCase() }),
    };

    const [total, data] = await Promise.all([
      prisma.pedidos.count({ where }),
      prisma.pedidos.findMany({
        where,
        orderBy: { id_pedido: "desc" },
        include: includePedido,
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

    const pedido = await prisma.pedidos.findUnique({
      where: { id_pedido: id },
      include: includePedido,
    });
    if (!pedido) {
      return res.status(404).json({ error: "Pedido no encontrado" });
    }

    res.json(pedido);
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

    const existe = await prisma.pedidos.findUnique({ where: { id_pedido: id } });
    if (!existe) {
      return res.status(404).json({ error: "Pedido no encontrado" });
    }

    await prisma.$transaction([
      prisma.detalle_pedido.deleteMany({ where: { id_pedido: id } }),
      prisma.pedidos.delete({ where: { id_pedido: id } }),
    ]);

    res.json({ mensaje: "Pedido eliminado correctamente", id_pedido: id });
  } catch (err) {
    next(err);
  }
};
