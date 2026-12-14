const bearerAuth = [{ bearerAuth: [] }];

const jsonBody = (example, schemaName) => ({
  required: true,
  content: {
    "application/json": {
      ...(schemaName && {
        schema: { $ref: `#/components/schemas/${schemaName}` },
      }),
      example,
    },
  },
});

const ok = (description, example) => ({
  description,
  content: { "application/json": { example } },
});

const noContent = (description) => ({ description });

const error = (description, example) => ({
  description,
  content: { "application/json": { example } },
});

const error400 = error("Datos inválidos o llave foránea inválida", {
  error: "Datos inválidos",
  detalles: [{ campo: "id_categoria", mensaje: "Debe ser mayor a 0" }],
});
const error401 = error("Token requerido o inválido", { error: "Token requerido" });
const error403 = error("El rol no tiene permiso", { error: "No tienes permiso" });
const error404 = error("Recurso no encontrado", { error: "Registro no encontrado" });

const authErrors = {
  400: error400,
  401: error401,
  403: error403,
  404: error404,
};

const idParam = (example = 1) => ({
  name: "id",
  in: "path",
  required: true,
  schema: { type: "integer", minimum: 1 },
  example,
});

const paginationParams = [
  {
    name: "page",
    in: "query",
    required: false,
    description: "Número de página (>= 1)",
    schema: { type: "integer", minimum: 1, default: 1 },
    example: 1,
  },
  {
    name: "limit",
    in: "query",
    required: false,
    description: "Registros por página (máximo 50)",
    schema: { type: "integer", minimum: 1, maximum: 50, default: 10 },
    example: 10,
  },
];

const filtro = (name, description, schema, example) => ({
  name,
  in: "query",
  required: false,
  description,
  schema,
  example,
});

const paginated = (description, itemExample) =>
  ok(description, {
    data: [itemExample],
    meta: {
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  });

const productoEjemplo = {
  id_producto: 1,
  id_categoria: 1,
  nombre: "Café americano",
  descripcion: "Café negro de 12 oz",
  precio: "4500.00",
  stock: 100,
  url_imagen: null,
  disponible: true,
  categoria: {
    id_categoria: 1,
    nombre: "Bebidas",
    descripcion: "Bebidas frías y calientes",
    activa: true,
  },
};

const categoriaEjemplo = {
  id_categoria: 1,
  nombre: "Bebidas",
  descripcion: "Bebidas frías y calientes",
  activa: true,
  _count: { productos: 2 },
};

const usuarioEjemplo = {
  id_usuario: 1,
  nombre_completo: "Administrador General",
  correo: "admin@tienda.com",
  telefono: "3001234567",
  rol: "ADMIN",
  fecha_registro: "2026-01-01T00:00:00.000Z",
};

const direccionEjemplo = {
  id_direccion: 1,
  id_usuario: 2,
  etiqueta: "Casa",
  direccion_linea: "Calle 123 #45-67",
  referencia: "Frente al parque",
  ciudad: "Bogotá",
  es_predeterminada: true,
  usuario: { id_usuario: 2, nombre_completo: "Ardey Pérez" },
};

const carritoEjemplo = {
  id_item: 1,
  id_usuario: 2,
  id_producto: 1,
  cantidad: 2,
  agregado_en: "2026-01-01T00:00:00.000Z",
  producto: { id_producto: 1, nombre: "Café americano", precio: "4500.00" },
  usuario: { id_usuario: 2, nombre_completo: "Ardey Pérez" },
};

const pedidoEjemplo = {
  id_pedido: 1,
  id_usuario: 2,
  id_direccion: 1,
  subtotal: "19500.00",
  costo_envio: "5000.00",
  total: "24500.00",
  estado: "PENDIENTE",
  creado_en: "2026-01-01T00:00:00.000Z",
  detalle_pedido: [
    {
      id_detalle: 1,
      id_pedido: 1,
      id_producto: 2,
      cantidad: 2,
      precio_unitario: "6000.00",
    },
  ],
  direccion: direccionEjemplo,
  usuario: {
    id_usuario: 2,
    nombre_completo: "Ardey Pérez",
    correo: "ardey@example.com",
  },
};

const resenaEjemplo = {
  id_resena: 1,
  id_usuario: 2,
  id_producto: 1,
  calificacion: 5,
  comentario: "Excelente café, muy aromático.",
  creada_en: "2026-01-01T00:00:00.000Z",
  usuario: { id_usuario: 2, nombre_completo: "Ardey Pérez" },
  producto: { id_producto: 1, nombre: "Café americano", precio: "4500.00" },
};

export default {
  openapi: "3.0.3",
  info: {
    title: "DayShop API",
    version: "1.0.0",
    description:
      "API de tienda con autenticación JWT, roles ADMIN/CLIENTE, validación con Zod, paginación, filtros y relaciones 1:N. Los endpoints protegidos requieren el header Authorization: Bearer <token>.",
  },
  servers: [
    { url: "http://localhost:3000", description: "Local" },
    { url: "https://tu-app.onrender.com", description: "Render (reemplazar por la URL real)" },
  ],
  tags: [
    { name: "Auth", description: "Registro y login" },
    { name: "Productos", description: "CRUD de productos (escritura solo ADMIN)" },
    { name: "Categorías", description: "CRUD de categorías (escritura solo ADMIN)" },
    { name: "Usuarios", description: "CRUD de usuarios (escritura solo ADMIN)" },
    { name: "Direcciones", description: "CRUD de direcciones de envío" },
    { name: "Carrito", description: "CRUD de items del carrito" },
    { name: "Pedidos", description: "CRUD de pedidos y su detalle" },
    { name: "Reseñas", description: "CRUD de reseñas de productos" },
    { name: "General", description: "Endpoints de utilidad" },
  ],
  paths: {
    "/api/auth/registro": {
      post: {
        tags: ["Auth"],
        summary: "Registra un nuevo usuario CLIENTE",
        requestBody: jsonBody(
          {
            nombre_completo: "Ana Gómez",
            correo: "ana@example.com",
            password: "Ana123*",
            telefono: "3001112233",
          },
          "RegistroInput"
        ),
        responses: {
          201: ok("Usuario registrado", usuarioEjemplo),
          400: error400,
          409: error("El correo ya está registrado", {
            error: "El correo ya está registrado",
          }),
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Inicia sesión y devuelve un token JWT",
        requestBody: jsonBody(
          { correo: "admin@tienda.com", password: "Admin123*" },
          "LoginInput"
        ),
        responses: {
          200: ok("Token JWT generado", {
            token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            usuario: {
              id_usuario: 1,
              nombre_completo: "Administrador General",
              correo: "admin@tienda.com",
              rol: "ADMIN",
            },
          }),
          400: error400,
          401: error("Credenciales inválidas", {
            error: "Credenciales inválidas",
          }),
        },
      },
    },
    "/api/saludo": {
      get: {
        tags: ["General"],
        summary: "Devuelve un saludo",
        responses: {
          200: ok("Saludo devuelto correctamente", {
            mensaje: "Hola desde mi API",
          }),
        },
      },
    },
    "/api/yo": {
      get: {
        tags: ["General"],
        summary: "Devuelve el nombre y la carrera del autor",
        responses: {
          200: ok("Información devuelta correctamente", {
            nombre: "Ardey",
            carrera: "Ingeniería de Software",
          }),
        },
      },
    },
    "/api/edad/{anio}": {
      get: {
        tags: ["General"],
        summary: "Calcula la edad a partir del año de nacimiento",
        parameters: [
          {
            name: "anio",
            in: "path",
            required: true,
            description: "Año de nacimiento",
            schema: {
              type: "integer",
              minimum: 1900,
              maximum: new Date().getFullYear(),
            },
            example: 2000,
          },
        ],
        responses: {
          200: ok("Edad calculada correctamente", { año: 2000, edad: 26 }),
          400: error("Año de nacimiento inválido", {
            error: "El año de nacimiento debe ser un número válido",
          }),
        },
      },
    },
    "/api/db-health": {
      get: {
        tags: ["General"],
        summary: "Verifica la conexión con la base de datos",
        responses: {
          200: ok("Base de datos disponible", {
            ok: true,
            ahora: "2026-01-01T00:00:00.000Z",
          }),
          500: error("Error de conexión con la base de datos", {
            ok: false,
            error: "No se pudo conectar",
          }),
        },
      },
    },
    "/api/productos": {
      get: {
        tags: ["Productos"],
        summary: "Lista productos con paginación y filtros",
        parameters: [
          ...paginationParams,
          filtro(
            "id_categoria",
            "Filtra por categoría (relación)",
            { type: "integer", minimum: 1 },
            1
          ),
          filtro(
            "nombre",
            "Búsqueda parcial por nombre, insensible a mayúsculas",
            { type: "string" },
            "café"
          ),
          filtro(
            "disponible",
            "Filtra por disponibilidad",
            { type: "boolean" },
            true
          ),
        ],
        responses: {
          200: paginated("Lista paginada de productos con su categoría", productoEjemplo),
          400: error400,
        },
      },
      post: {
        tags: ["Productos"],
        summary: "Crea un producto (solo ADMIN)",
        security: bearerAuth,
        requestBody: jsonBody(
          {
            id_categoria: 1,
            nombre: "Capuchino",
            descripcion: "Capuchino de 8 oz",
            precio: 6500,
            stock: 40,
            url_imagen: "https://example.com/capuchino.jpg",
            disponible: true,
          },
          "ProductoInput"
        ),
        responses: {
          200: ok("Producto creado", productoEjemplo),
          ...authErrors,
        },
      },
    },
    "/api/productos/{id}": {
      get: {
        tags: ["Productos"],
        summary: "Obtiene un producto por id",
        parameters: [idParam(1)],
        responses: {
          200: ok("Producto encontrado", productoEjemplo),
          400: error("Id inválido", { error: "El id debe ser un número válido" }),
          404: error("Producto no encontrado", {
            error: "Producto no encontrado",
          }),
        },
      },
      put: {
        tags: ["Productos"],
        summary: "Actualiza un producto (solo ADMIN)",
        security: bearerAuth,
        parameters: [idParam(1)],
        requestBody: jsonBody(
          { precio: 7000, stock: 25, disponible: true },
          "ProductoUpdate"
        ),
        responses: {
          200: ok("Producto actualizado", productoEjemplo),
          ...authErrors,
        },
      },
      delete: {
        tags: ["Productos"],
        summary: "Elimina un producto (solo ADMIN)",
        description:
          "Responde 400 si el producto tiene registros asociados (llave foránea P2003).",
        security: bearerAuth,
        parameters: [idParam(1)],
        responses: {
          204: noContent("Producto eliminado"),
          400: error("Producto con registros asociados o id inválido", {
            error: "El producto tiene registros asociados",
          }),
          401: error401,
          403: error403,
          404: error404,
        },
      },
    },
    "/api/categorias": {
      get: {
        tags: ["Categorías"],
        summary: "Lista categorías con paginación y filtros",
        parameters: [
          ...paginationParams,
          filtro(
            "nombre",
            "Búsqueda parcial por nombre",
            { type: "string" },
            "bebi"
          ),
          filtro("activa", "Filtra por estado activo", { type: "boolean" }, true),
        ],
        responses: {
          200: paginated("Lista paginada de categorías", categoriaEjemplo),
          400: error400,
        },
      },
      post: {
        tags: ["Categorías"],
        summary: "Crea una categoría (solo ADMIN)",
        security: bearerAuth,
        requestBody: jsonBody(
          {
            nombre: "Bebidas calientes",
            descripcion: "Cafés y tés",
            activa: true,
          },
          "CategoriaInput"
        ),
        responses: {
          201: ok("Categoría creada", categoriaEjemplo),
          ...authErrors,
        },
      },
    },
    "/api/categorias/{id}": {
      get: {
        tags: ["Categorías"],
        summary: "Obtiene una categoría por id",
        parameters: [idParam(1)],
        responses: {
          200: ok("Categoría encontrada", categoriaEjemplo),
          400: error("Id inválido", { error: "El id debe ser un número válido" }),
          404: error("Categoría no encontrada", {
            error: "Categoría no encontrada",
          }),
        },
      },
      put: {
        tags: ["Categorías"],
        summary: "Actualiza una categoría (solo ADMIN)",
        security: bearerAuth,
        parameters: [idParam(1)],
        requestBody: jsonBody(
          { descripcion: "Cafés, tés e infusiones", activa: true },
          "CategoriaUpdate"
        ),
        responses: {
          200: ok("Categoría actualizada", categoriaEjemplo),
          ...authErrors,
        },
      },
      delete: {
        tags: ["Categorías"],
        summary: "Elimina una categoría (solo ADMIN)",
        security: bearerAuth,
        parameters: [idParam(1)],
        responses: {
          200: ok("Categoría eliminada", {
            mensaje: "Categoría eliminada correctamente",
            id_categoria: 1,
          }),
          ...authErrors,
        },
      },
    },
    "/api/usuarios": {
      get: {
        tags: ["Usuarios"],
        summary: "Lista usuarios con paginación y filtros (sin password_hash)",
        parameters: [
          ...paginationParams,
          filtro(
            "rol",
            "Filtra por rol",
            { type: "string", enum: ["ADMIN", "CLIENTE"] },
            "ADMIN"
          ),
          filtro(
            "correo",
            "Búsqueda parcial por correo",
            { type: "string" },
            "tienda"
          ),
          filtro(
            "nombre_completo",
            "Búsqueda parcial por nombre",
            { type: "string" },
            "Ardey"
          ),
        ],
        responses: {
          200: paginated("Lista paginada de usuarios", usuarioEjemplo),
          400: error400,
        },
      },
      post: {
        tags: ["Usuarios"],
        summary: "Crea un usuario (solo ADMIN)",
        security: bearerAuth,
        requestBody: jsonBody(
          {
            nombre_completo: "Ana Gómez",
            correo: "ana@example.com",
            password: "Ana123*",
            telefono: "3001112233",
            rol: "CLIENTE",
          },
          "UsuarioInput"
        ),
        responses: {
          201: ok("Usuario creado", usuarioEjemplo),
          ...authErrors,
        },
      },
    },
    "/api/usuarios/{id}": {
      get: {
        tags: ["Usuarios"],
        summary: "Obtiene un usuario por id",
        parameters: [idParam(2)],
        responses: {
          200: ok("Usuario encontrado (sin password_hash)", usuarioEjemplo),
          400: error("Id inválido", { error: "El id debe ser un número válido" }),
          404: error("Usuario no encontrado", {
            error: "Usuario no encontrado",
          }),
        },
      },
      put: {
        tags: ["Usuarios"],
        summary: "Actualiza un usuario (solo ADMIN)",
        security: bearerAuth,
        parameters: [idParam(2)],
        requestBody: jsonBody(
          {
            nombre_completo: "Ana María Gómez",
            telefono: "3009998877",
            password: "Nueva123*",
            rol: "CLIENTE",
          },
          "UsuarioUpdate"
        ),
        responses: {
          200: ok("Usuario actualizado", usuarioEjemplo),
          ...authErrors,
        },
      },
      delete: {
        tags: ["Usuarios"],
        summary: "Elimina un usuario (solo ADMIN)",
        security: bearerAuth,
        parameters: [idParam(2)],
        responses: {
          200: ok("Usuario eliminado", {
            mensaje: "Usuario eliminado correctamente",
            id_usuario: 2,
          }),
          ...authErrors,
        },
      },
    },
    "/api/direcciones-envio": {
      get: {
        tags: ["Direcciones"],
        summary: "Lista direcciones con paginación y filtros",
        parameters: [
          ...paginationParams,
          filtro(
            "id_usuario",
            "Filtra por usuario",
            { type: "integer", minimum: 1 },
            2
          ),
          filtro(
            "ciudad",
            "Búsqueda parcial por ciudad",
            { type: "string" },
            "Bogotá"
          ),
        ],
        responses: {
          200: paginated("Lista paginada de direcciones", direccionEjemplo),
          400: error400,
        },
      },
      post: {
        tags: ["Direcciones"],
        summary: "Crea una dirección de envío (ADMIN o CLIENTE)",
        security: bearerAuth,
        requestBody: jsonBody(
          {
            id_usuario: 2,
            etiqueta: "Casa",
            direccion_linea: "Calle 50 #10-20",
            referencia: "Apto 301",
            ciudad: "Bogotá",
            es_predeterminada: false,
          },
          "DireccionInput"
        ),
        responses: {
          201: ok("Dirección creada", direccionEjemplo),
          ...authErrors,
        },
      },
    },
    "/api/direcciones-envio/{id}": {
      get: {
        tags: ["Direcciones"],
        summary: "Obtiene una dirección por id",
        parameters: [idParam(1)],
        responses: {
          200: ok("Dirección encontrada", direccionEjemplo),
          400: error("Id inválido", { error: "El id debe ser un número válido" }),
          404: error("Dirección no encontrada", {
            error: "Dirección no encontrada",
          }),
        },
      },
      put: {
        tags: ["Direcciones"],
        summary: "Actualiza una dirección de envío (ADMIN o CLIENTE)",
        security: bearerAuth,
        parameters: [idParam(1)],
        requestBody: jsonBody(
          {
            referencia: "Apto 502",
            ciudad: "Medellín",
            es_predeterminada: true,
          },
          "DireccionUpdate"
        ),
        responses: {
          200: ok("Dirección actualizada", direccionEjemplo),
          ...authErrors,
        },
      },
      delete: {
        tags: ["Direcciones"],
        summary: "Elimina una dirección de envío (ADMIN o CLIENTE)",
        security: bearerAuth,
        parameters: [idParam(1)],
        responses: {
          200: ok("Dirección eliminada", {
            mensaje: "Dirección eliminada correctamente",
            id_direccion: 1,
          }),
          ...authErrors,
        },
      },
    },
    "/api/carrito-items": {
      get: {
        tags: ["Carrito"],
        summary: "Lista items del carrito con paginación y filtros",
        parameters: [
          ...paginationParams,
          filtro(
            "id_usuario",
            "Filtra por usuario",
            { type: "integer", minimum: 1 },
            2
          ),
          filtro(
            "id_producto",
            "Filtra por producto",
            { type: "integer", minimum: 1 },
            1
          ),
        ],
        responses: {
          200: paginated("Lista paginada de items del carrito", carritoEjemplo),
          400: error400,
        },
      },
      post: {
        tags: ["Carrito"],
        summary: "Agrega un producto al carrito (ADMIN o CLIENTE)",
        security: bearerAuth,
        requestBody: jsonBody(
          { id_usuario: 2, id_producto: 1, cantidad: 2 },
          "CarritoItemInput"
        ),
        responses: {
          201: ok("Item agregado", carritoEjemplo),
          ...authErrors,
        },
      },
    },
    "/api/carrito-items/{id}": {
      get: {
        tags: ["Carrito"],
        summary: "Obtiene un item del carrito por id",
        parameters: [idParam(1)],
        responses: {
          200: ok("Item encontrado", carritoEjemplo),
          400: error("Id inválido", { error: "El id debe ser un número válido" }),
          404: error("Item no encontrado", { error: "Item no encontrado" }),
        },
      },
      put: {
        tags: ["Carrito"],
        summary: "Actualiza un item del carrito (ADMIN o CLIENTE)",
        security: bearerAuth,
        parameters: [idParam(1)],
        requestBody: jsonBody(
          { id_producto: 1, cantidad: 5 },
          "CarritoItemUpdate"
        ),
        responses: {
          200: ok("Item actualizado", carritoEjemplo),
          ...authErrors,
        },
      },
      delete: {
        tags: ["Carrito"],
        summary: "Elimina un item del carrito (ADMIN o CLIENTE)",
        security: bearerAuth,
        parameters: [idParam(1)],
        responses: {
          200: ok("Item eliminado", {
            mensaje: "Item del carrito eliminado correctamente",
            id_item: 1,
          }),
          ...authErrors,
        },
      },
    },
    "/api/pedidos": {
      get: {
        tags: ["Pedidos"],
        summary: "Lista pedidos con paginación y filtros",
        parameters: [
          ...paginationParams,
          filtro(
            "id_usuario",
            "Filtra por usuario",
            { type: "integer", minimum: 1 },
            2
          ),
          filtro(
            "estado",
            "Filtra por estado del pedido",
            {
              type: "string",
              enum: ["PENDIENTE", "PAGADO", "ENVIADO", "ENTREGADO", "CANCELADO"],
            },
            "PENDIENTE"
          ),
        ],
        responses: {
          200: paginated("Lista paginada de pedidos con su detalle", pedidoEjemplo),
          400: error400,
        },
      },
      post: {
        tags: ["Pedidos"],
        summary: "Crea un pedido con sus items (ADMIN o CLIENTE)",
        security: bearerAuth,
        requestBody: jsonBody(
          {
            id_usuario: 2,
            id_direccion: 1,
            costo_envio: 5000,
            estado: "PENDIENTE",
            items: [
              { id_producto: 1, cantidad: 2 },
              { id_producto: 3, cantidad: 1 },
            ],
          },
          "PedidoInput"
        ),
        responses: {
          201: ok("Pedido creado", pedidoEjemplo),
          ...authErrors,
        },
      },
    },
    "/api/pedidos/{id}": {
      get: {
        tags: ["Pedidos"],
        summary: "Obtiene un pedido por id",
        parameters: [idParam(1)],
        responses: {
          200: ok("Pedido encontrado con su detalle", pedidoEjemplo),
          400: error("Id inválido", { error: "El id debe ser un número válido" }),
          404: error("Pedido no encontrado", { error: "Pedido no encontrado" }),
        },
      },
      put: {
        tags: ["Pedidos"],
        summary: "Actualiza un pedido (solo ADMIN)",
        security: bearerAuth,
        parameters: [idParam(1)],
        requestBody: jsonBody(
          {
            estado: "ENVIADO",
            costo_envio: 7000,
            items: [
              { id_producto: 1, cantidad: 1 },
              { id_producto: 3, cantidad: 2 },
            ],
          },
          "PedidoUpdate"
        ),
        responses: {
          200: ok("Pedido actualizado", pedidoEjemplo),
          ...authErrors,
        },
      },
      delete: {
        tags: ["Pedidos"],
        summary: "Elimina un pedido y su detalle (solo ADMIN)",
        security: bearerAuth,
        parameters: [idParam(1)],
        responses: {
          200: ok("Pedido eliminado", {
            mensaje: "Pedido eliminado correctamente",
            id_pedido: 1,
          }),
          ...authErrors,
        },
      },
    },
    "/api/resenas": {
      get: {
        tags: ["Reseñas"],
        summary: "Lista reseñas con paginación y filtros",
        parameters: [
          ...paginationParams,
          filtro(
            "id_usuario",
            "Filtra por usuario",
            { type: "integer", minimum: 1 },
            2
          ),
          filtro(
            "id_producto",
            "Filtra por producto",
            { type: "integer", minimum: 1 },
            1
          ),
          filtro(
            "calificacion",
            "Filtra por calificación (1 a 5)",
            { type: "integer", minimum: 1, maximum: 5 },
            5
          ),
        ],
        responses: {
          200: paginated("Lista paginada de reseñas", resenaEjemplo),
          400: error400,
        },
      },
      post: {
        tags: ["Reseñas"],
        summary: "Crea una reseña de un producto (ADMIN o CLIENTE)",
        security: bearerAuth,
        requestBody: jsonBody(
          {
            id_usuario: 2,
            id_producto: 1,
            calificacion: 5,
            comentario: "Excelente café",
          },
          "ResenaInput"
        ),
        responses: {
          201: ok("Reseña creada", resenaEjemplo),
          ...authErrors,
        },
      },
    },
    "/api/resenas/{id}": {
      get: {
        tags: ["Reseñas"],
        summary: "Obtiene una reseña por id",
        parameters: [idParam(1)],
        responses: {
          200: ok("Reseña encontrada", resenaEjemplo),
          400: error("Id inválido", { error: "El id debe ser un número válido" }),
          404: error("Reseña no encontrada", {
            error: "Reseña no encontrada",
          }),
        },
      },
      put: {
        tags: ["Reseñas"],
        summary: "Actualiza una reseña (ADMIN o CLIENTE)",
        security: bearerAuth,
        parameters: [idParam(1)],
        requestBody: jsonBody(
          { calificacion: 4, comentario: "Muy bueno" },
          "ResenaUpdate"
        ),
        responses: {
          200: ok("Reseña actualizada", resenaEjemplo),
          ...authErrors,
        },
      },
      delete: {
        tags: ["Reseñas"],
        summary: "Elimina una reseña (ADMIN o CLIENTE)",
        security: bearerAuth,
        parameters: [idParam(1)],
        responses: {
          200: ok("Reseña eliminada", {
            mensaje: "Reseña eliminada correctamente",
            id_resena: 1,
          }),
          ...authErrors,
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description:
          "Token JWT obtenido en POST /api/auth/login. Formato: Bearer <token>.",
      },
    },
    schemas: {
      Error: {
        type: "object",
        properties: {
          error: { type: "string" },
          detalles: {
            type: "array",
            items: {
              type: "object",
              properties: {
                campo: { type: "string" },
                mensaje: { type: "string" },
              },
            },
          },
        },
      },
      PaginationMeta: {
        type: "object",
        properties: {
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 10 },
          total: { type: "integer", example: 1 },
          totalPages: { type: "integer", example: 1 },
          hasNextPage: { type: "boolean", example: false },
          hasPrevPage: { type: "boolean", example: false },
        },
      },
      LoginInput: {
        type: "object",
        required: ["correo", "password"],
        properties: {
          correo: { type: "string", format: "email" },
          password: { type: "string" },
        },
      },
      RegistroInput: {
        type: "object",
        required: ["nombre_completo", "correo", "password"],
        properties: {
          nombre_completo: { type: "string" },
          correo: { type: "string", format: "email" },
          password: { type: "string", minLength: 6 },
          telefono: { type: "string", nullable: true },
        },
      },
      ProductoInput: {
        type: "object",
        required: ["nombre", "precio"],
        properties: {
          id_categoria: { type: "integer", nullable: true },
          nombre: { type: "string", minLength: 3 },
          descripcion: { type: "string", nullable: true },
          precio: { type: "number", minimum: 0 },
          stock: { type: "integer", minimum: 0 },
          url_imagen: { type: "string", nullable: true },
          disponible: { type: "boolean" },
        },
      },
      ProductoUpdate: {
        type: "object",
        properties: {
          id_categoria: { type: "integer", nullable: true },
          nombre: { type: "string", minLength: 3 },
          descripcion: { type: "string", nullable: true },
          precio: { type: "number", minimum: 0 },
          stock: { type: "integer", minimum: 0 },
          url_imagen: { type: "string", nullable: true },
          disponible: { type: "boolean" },
        },
      },
      CategoriaInput: {
        type: "object",
        required: ["nombre"],
        properties: {
          nombre: { type: "string", minLength: 3 },
          descripcion: { type: "string", nullable: true },
          activa: { type: "boolean" },
        },
      },
      CategoriaUpdate: {
        type: "object",
        properties: {
          nombre: { type: "string", minLength: 3 },
          descripcion: { type: "string", nullable: true },
          activa: { type: "boolean" },
        },
      },
      UsuarioInput: {
        type: "object",
        required: ["nombre_completo", "correo", "password"],
        properties: {
          nombre_completo: { type: "string", minLength: 3 },
          correo: { type: "string", format: "email" },
          password: { type: "string", minLength: 6 },
          telefono: { type: "string", nullable: true },
          rol: { type: "string", enum: ["ADMIN", "CLIENTE"] },
        },
      },
      UsuarioUpdate: {
        type: "object",
        properties: {
          nombre_completo: { type: "string", minLength: 3 },
          correo: { type: "string", format: "email" },
          password: { type: "string", minLength: 6 },
          telefono: { type: "string", nullable: true },
          rol: { type: "string", enum: ["ADMIN", "CLIENTE"] },
        },
      },
      DireccionInput: {
        type: "object",
        required: ["id_usuario", "direccion_linea", "ciudad"],
        properties: {
          id_usuario: { type: "integer" },
          etiqueta: { type: "string", nullable: true },
          direccion_linea: { type: "string" },
          referencia: { type: "string", nullable: true },
          ciudad: { type: "string" },
          es_predeterminada: { type: "boolean" },
        },
      },
      DireccionUpdate: {
        type: "object",
        properties: {
          etiqueta: { type: "string", nullable: true },
          direccion_linea: { type: "string" },
          referencia: { type: "string", nullable: true },
          ciudad: { type: "string" },
          es_predeterminada: { type: "boolean" },
        },
      },
      CarritoItemInput: {
        type: "object",
        required: ["id_usuario", "id_producto"],
        properties: {
          id_usuario: { type: "integer" },
          id_producto: { type: "integer" },
          cantidad: { type: "integer", minimum: 1 },
        },
      },
      CarritoItemUpdate: {
        type: "object",
        properties: {
          id_producto: { type: "integer" },
          cantidad: { type: "integer", minimum: 1 },
        },
      },
      PedidoInput: {
        type: "object",
        required: ["id_usuario", "id_direccion", "items"],
        properties: {
          id_usuario: { type: "integer" },
          id_direccion: { type: "integer" },
          costo_envio: { type: "number", minimum: 0 },
          estado: {
            type: "string",
            enum: ["PENDIENTE", "PAGADO", "ENVIADO", "ENTREGADO", "CANCELADO"],
          },
          items: {
            type: "array",
            items: {
              type: "object",
              required: ["id_producto", "cantidad"],
              properties: {
                id_producto: { type: "integer" },
                cantidad: { type: "integer", minimum: 1 },
              },
            },
          },
        },
      },
      PedidoUpdate: {
        type: "object",
        properties: {
          id_direccion: { type: "integer" },
          costo_envio: { type: "number", minimum: 0 },
          estado: {
            type: "string",
            enum: ["PENDIENTE", "PAGADO", "ENVIADO", "ENTREGADO", "CANCELADO"],
          },
          items: {
            type: "array",
            items: {
              type: "object",
              required: ["id_producto", "cantidad"],
              properties: {
                id_producto: { type: "integer" },
                cantidad: { type: "integer", minimum: 1 },
              },
            },
          },
        },
      },
      ResenaInput: {
        type: "object",
        required: ["id_usuario", "id_producto", "calificacion"],
        properties: {
          id_usuario: { type: "integer" },
          id_producto: { type: "integer" },
          calificacion: { type: "integer", minimum: 1, maximum: 5 },
          comentario: { type: "string", nullable: true },
        },
      },
      ResenaUpdate: {
        type: "object",
        properties: {
          calificacion: { type: "integer", minimum: 1, maximum: 5 },
          comentario: { type: "string", nullable: true },
        },
      },
    },
  },
};
