const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 10;

export function paginar(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limiteSolicitado = Number.parseInt(query.limit, 10) || DEFAULT_LIMIT;
  const limit = Math.min(MAX_LIMIT, Math.max(1, limiteSolicitado));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function metaPaginacion(page, limit, total) {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

export function enteroPositivo(valor) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0 ? numero : null;
}

export function textoBusqueda(valor) {
  return typeof valor === "string" && valor.trim() !== "" ? valor.trim() : null;
}
