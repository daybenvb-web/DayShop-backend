import prisma from "../prisma.js";
import {
  paginar,
  metaPaginacion,
  enteroPositivo,
  textoBusqueda,
} from "../utils/pagination.js";

export const crear = async (req, res, next) => {
  try {
    const { id_usuario, direccion_linea, ciudad } = req.body;

    if (!id_usuario) {
      return res.status(400).json({ error: "El id_usuario es obligatorio" });
    }
    if (!direccion_linea || typeof direccion_linea !== "string") {
      return res.status(400).json({ error: "La direccion_linea es obligatoria" });
    }
    if (!ciudad || typeof ciudad !== "string") {
      return res.status(400).json({ error: "La ciudad es obligatoria" });
    }

    const usuario = await prisma.usuarios.findUnique({
      where: { id_usuario: Number(id_usuario) },
    });
    if (!usuario) {
      return res.status(404).json({ error: "El usuario no existe" });
    }

    const esPredeterminada = req.body.es_predeterminada ?? false;

    const nueva = await prisma.$transaction(async (tx) => {
      const direccion = await tx.direcciones_envio.create({
        data: {
          id_usuario: Number(id_usuario),
          etiqueta: req.body.etiqueta ?? null,
          direccion_linea,
          referencia: req.body.referencia ?? null,
          ciudad,
          es_predeterminada: esPredeterminada,
        },
      });

      if (esPredeterminada) {
        await tx.direcciones_envio.updateMany({
          where: {
            id_usuario: Number(id_usuario),
            id_direccion: { not: direccion.id_direccion },
          },
          data: { es_predeterminada: false },
        });
      }

      return direccion;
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

    const existe = await prisma.direcciones_envio.findUnique({
      where: { id_direccion: id },
    });
    if (!existe) {
      return res.status(404).json({ error: "Dirección no encontrada" });
    }

    const data = {};
    if (req.body.etiqueta !== undefined) data.etiqueta = req.body.etiqueta;
    if (req.body.direccion_linea !== undefined) {
      if (!req.body.direccion_linea || typeof req.body.direccion_linea !== "string") {
        return res.status(400).json({ error: "La direccion_linea debe ser un texto válido" });
      }
      data.direccion_linea = req.body.direccion_linea;
    }
    if (req.body.referencia !== undefined) data.referencia = req.body.referencia;
    if (req.body.ciudad !== undefined) {
      if (!req.body.ciudad || typeof req.body.ciudad !== "string") {
        return res.status(400).json({ error: "La ciudad debe ser un texto válido" });
      }
      data.ciudad = req.body.ciudad;
    }
    if (req.body.es_predeterminada !== undefined) {
      data.es_predeterminada = req.body.es_predeterminada;
    }

    const actualizada = await prisma.$transaction(async (tx) => {
      const direccion = await tx.direcciones_envio.update({
        where: { id_direccion: id },
        data,
      });

      if (data.es_predeterminada === true) {
        await tx.direcciones_envio.updateMany({
          where: {
            id_usuario: existe.id_usuario,
            id_direccion: { not: id },
          },
          data: { es_predeterminada: false },
        });
      }

      return direccion;
    });

    res.json(actualizada);
  } catch (err) {
    next(err);
  }
};

export const listar = async (req, res, next) => {
  try {
    const { page, limit, skip } = paginar(req.query);
    const { id_usuario, ciudad } = req.query;
    const usuarioId = enteroPositivo(id_usuario);
    const busquedaCiudad = textoBusqueda(ciudad);

    const where = {
      ...(usuarioId && { id_usuario: usuarioId }),
      ...(busquedaCiudad && {
        ciudad: { contains: busquedaCiudad, mode: "insensitive" },
      }),
    };

    const [total, data] = await Promise.all([
      prisma.direcciones_envio.count({ where }),
      prisma.direcciones_envio.findMany({
        where,
        orderBy: { id_direccion: "asc" },
        include: {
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

    const direccion = await prisma.direcciones_envio.findUnique({
      where: { id_direccion: id },
      include: {
        usuario: { select: { id_usuario: true, nombre_completo: true } },
      },
    });
    if (!direccion) {
      return res.status(404).json({ error: "Dirección no encontrada" });
    }

    res.json(direccion);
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

    const existe = await prisma.direcciones_envio.findUnique({
      where: { id_direccion: id },
    });
    if (!existe) {
      return res.status(404).json({ error: "Dirección no encontrada" });
    }

    const pedidos = await prisma.pedidos.count({ where: { id_direccion: id } });
    if (pedidos > 0) {
      return res.status(400).json({
        error: "No se puede eliminar la dirección porque tiene pedidos asociados",
      });
    }

    await prisma.direcciones_envio.delete({ where: { id_direccion: id } });
    res.json({ mensaje: "Dirección eliminada correctamente", id_direccion: id });
  } catch (err) {
    next(err);
  }
};
