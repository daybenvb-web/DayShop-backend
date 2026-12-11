export default {
    openapi: "3.0.3",
    info: {
        title: "Mi primera API en express",
        version: "1.0.0",
        description: "Backend Developer Web"
    },

    paths: {
        "/api/auth/registro": {
            post: {
                tags: ["Auth"],
                summary: "Registra un nuevo usuario",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: {
                                nombre_completo: "Ana Gómez",
                                correo: "ana@example.com",
                                password: "Ana123*",
                                telefono: "3001112233"
                            }
                        }
                    }
                },
                responses: {
                    201: { description: "Usuario registrado" },
                    400: { description: "Datos inválidos" },
                    409: { description: "El correo ya está registrado" }
                }
            }
        },
        "/api/auth/login": {
            post: {
                tags: ["Auth"],
                summary: "Inicia sesión y devuelve un token JWT",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: {
                                correo: "ana@example.com",
                                password: "Ana123*"
                            }
                        }
                    }
                },
                responses: {
                    200: { description: "Token JWT generado" },
                    400: { description: "Datos inválidos" },
                    401: { description: "Credenciales inválidas" }
                }
            }
        },
        "/api/saludo": {
            get: {
                tags: ["General"],
                summary: "Devuelve un saludo",
                description: "Devuelve un saludo",
                responses: {
                    200: {
                        description: "Saludo devuelto correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    mensaje: "Hola desde mi API"
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/yo": {
            get: {
                tags: ["General"],
                summary: "Devuelve mi nombre y carrera",
                description: "Devuelve el nombre y la carrera del autor de la API",
                responses: {
                    200: {
                        description: "Información devuelta correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    nombre: "Ardey",
                                    carrera: "Ingeniería de Software"
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/edad/{anio}": {
            get: {
                tags: ["General"],
                summary: "Calcula la edad a partir del año de nacimiento",
                description: "Recibe el año de nacimiento como parámetro y devuelve la edad actual",
                parameters: [
                    {
                        name: "anio",
                        in: "path",
                        required: true,
                        description: "Año de nacimiento de la persona",
                        schema: {
                            type: "integer",
                            minimum: 1900,
                            maximum: new Date().getFullYear()
                        },
                        example: 2000
                    }
                ],
                responses: {
                    200: {
                        description: "Edad calculada correctamente",
                        content: {
                            "application/json": {
                                example: {
                                    "año": 2000,
                                    edad: 26
                                }
                            }
                        }
                    },
                    400: {
                        description: "Año de nacimiento inválido",
                        content: {
                            "application/json": {
                                example: {
                                    error: "El año de nacimiento debe ser un número válido"
                                }
                            }
                        }
                    }
                }
            }
        },
        "/api/productos": {
            get: {
                tags: ["Productos"],
                summary: "Lista productos con paginación y filtros",
                parameters: [
                    {
                        name: "page",
                        in: "query",
                        required: false,
                        description: "Número de página (>= 1)",
                        schema: { type: "integer", minimum: 1, default: 1 },
                        example: 1
                    },
                    {
                        name: "limit",
                        in: "query",
                        required: false,
                        description: "Registros por página (máximo 50)",
                        schema: { type: "integer", minimum: 1, maximum: 50, default: 10 },
                        example: 10
                    },
                    {
                        name: "id_categoria",
                        in: "query",
                        required: false,
                        description: "Filtra por categoría (relación)",
                        schema: { type: "integer" },
                        example: 1
                    },
                    {
                        name: "nombre",
                        in: "query",
                        required: false,
                        description: "Filtra por nombre (búsqueda parcial, insensible a mayúsculas)",
                        schema: { type: "string" },
                        example: "café"
                    }
                ],
                responses: {
                    200: {
                        description: "Lista paginada de productos con su categoría",
                        content: {
                            "application/json": {
                                example: {
                                    data: [
                                        {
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
                                                activa: true
                                            }
                                        }
                                    ],
                                    meta: {
                                        page: 1,
                                        limit: 10,
                                        total: 1,
                                        totalPages: 1,
                                        hasNextPage: false,
                                        hasPrevPage: false
                                    }
                                }
                            }
                        }
                    }
                }
            },
            post: {
                tags: ["Productos"],
                summary: "Crea un producto",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: {
                                nombre: "Capuchino",
                                descripcion: "Capuchino de 8 oz",
                                precio: 6500,
                                stock: 40,
                                id_categoria: 1,
                                disponible: true
                            }
                        }
                    }
                },
                responses: {
                    200: { description: "Producto creado" },
                    400: { description: "Datos inválidos" }
                }
            }
        },
        "/api/productos/{id}": {
            get: {
                tags: ["Productos"],
                summary: "Obtiene un producto por id",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer" },
                        example: 1
                    }
                ],
                responses: {
                    200: { description: "Producto encontrado" },
                    404: { description: "Producto no encontrado" }
                }
            },
            put: {
                tags: ["Productos"],
                summary: "Actualiza un producto",
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer" },
                        example: 1
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: { precio: 7000, stock: 25 }
                        }
                    }
                },
                responses: {
                    200: { description: "Producto actualizado" },
                    404: { description: "Producto no encontrado" }
                }
            },
            delete: {
                tags: ["Productos"],
                summary: "Elimina un producto",
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer" },
                        example: 1
                    }
                ],
                responses: {
                    200: { description: "Producto eliminado" },
                    404: { description: "Producto no encontrado" }
                }
            }
        },
        "/api/categorias": {
            get: {
                tags: ["Categorías"],
                summary: "Lista todas las categorías",
                responses: { 200: { description: "Lista de categorías" } }
            },
            post: {
                tags: ["Categorías"],
                summary: "Crea una categoría",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: {
                                nombre: "Bebidas calientes",
                                descripcion: "Cafés y tés",
                                activa: true
                            }
                        }
                    }
                },
                responses: {
                    201: { description: "Categoría creada" },
                    400: { description: "Datos inválidos o nombre duplicado" }
                }
            }
        },
        "/api/usuarios": {
            get: {
                tags: ["Usuarios"],
                summary: "Lista todos los usuarios",
                responses: { 200: { description: "Lista de usuarios (sin password_hash)" } }
            },
            post: {
                tags: ["Usuarios"],
                summary: "Crea un usuario",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: {
                                nombre_completo: "Ana Gómez",
                                correo: "ana@example.com",
                                password: "Ana123*",
                                telefono: "3001112233",
                                rol: "CLIENTE"
                            }
                        }
                    }
                },
                responses: {
                    201: { description: "Usuario creado" },
                    400: { description: "Datos inválidos o correo duplicado" }
                }
            }
        },
        "/api/direcciones-envio": {
            get: {
                tags: ["Direcciones"],
                summary: "Lista todas las direcciones de envío",
                responses: { 200: { description: "Lista de direcciones" } }
            },
            post: {
                tags: ["Direcciones"],
                summary: "Crea una dirección de envío",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: {
                                id_usuario: 2,
                                etiqueta: "Casa",
                                direccion_linea: "Calle 50 #10-20",
                                referencia: "Apto 301",
                                ciudad: "Bogotá",
                                es_predeterminada: false
                            }
                        }
                    }
                },
                responses: {
                    201: { description: "Dirección creada" },
                    400: { description: "Datos inválidos" },
                    404: { description: "Usuario no encontrado" }
                }
            }
        },
        "/api/carrito-items": {
            get: {
                tags: ["Carrito"],
                summary: "Lista todos los items del carrito",
                responses: { 200: { description: "Lista de items del carrito" } }
            },
            post: {
                tags: ["Carrito"],
                summary: "Agrega un producto al carrito",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: {
                                id_usuario: 2,
                                id_producto: 1,
                                cantidad: 2
                            }
                        }
                    }
                },
                responses: {
                    201: { description: "Item agregado" },
                    400: { description: "Datos inválidos" },
                    404: { description: "Usuario o producto no encontrado" }
                }
            }
        },
        "/api/pedidos": {
            get: {
                tags: ["Pedidos"],
                summary: "Lista todos los pedidos",
                responses: { 200: { description: "Lista de pedidos con su detalle" } }
            },
            post: {
                tags: ["Pedidos"],
                summary: "Crea un pedido con sus items",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: {
                                id_usuario: 2,
                                id_direccion: 1,
                                costo_envio: 5000,
                                estado: "PENDIENTE",
                                items: [
                                    { id_producto: 1, cantidad: 2 },
                                    { id_producto: 3, cantidad: 1 }
                                ]
                            }
                        }
                    }
                },
                responses: {
                    201: { description: "Pedido creado" },
                    400: { description: "Datos inválidos" },
                    404: { description: "Usuario, dirección o producto no encontrado" }
                }
            }
        },
        "/api/categorias/{id}": {
            get: {
                tags: ["Categorías"],
                summary: "Obtiene una categoría por id",
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                responses: {
                    200: { description: "Categoría encontrada" },
                    404: { description: "Categoría no encontrada" }
                }
            },
            delete: {
                tags: ["Categorías"],
                summary: "Elimina una categoría",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                responses: {
                    200: { description: "Categoría eliminada" },
                    400: { description: "Tiene productos asociados" },
                    404: { description: "Categoría no encontrada" }
                }
            },
            put: {
                tags: ["Categorías"],
                summary: "Actualiza una categoría",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: { descripcion: "Cafés, tés e infusiones", activa: true }
                        }
                    }
                },
                responses: {
                    200: { description: "Categoría actualizada" },
                    400: { description: "Datos inválidos o nombre duplicado" },
                    404: { description: "Categoría no encontrada" }
                }
            }
        },
        "/api/usuarios/{id}": {
            get: {
                tags: ["Usuarios"],
                summary: "Obtiene un usuario por id",
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 2 }
                ],
                responses: {
                    200: { description: "Usuario encontrado (sin password_hash)" },
                    404: { description: "Usuario no encontrado" }
                }
            },
            delete: {
                tags: ["Usuarios"],
                summary: "Elimina un usuario",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 2 }
                ],
                responses: {
                    200: { description: "Usuario eliminado" },
                    400: { description: "Tiene direcciones, carrito o pedidos asociados" },
                    404: { description: "Usuario no encontrado" }
                }
            },
            put: {
                tags: ["Usuarios"],
                summary: "Actualiza un usuario",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 2 }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: { nombre_completo: "Ana María Gómez", telefono: "3009998877", password: "Nueva123*" }
                        }
                    }
                },
                responses: {
                    200: { description: "Usuario actualizado" },
                    400: { description: "Datos inválidos o correo duplicado" },
                    404: { description: "Usuario no encontrado" }
                }
            }
        },
        "/api/direcciones-envio/{id}": {
            get: {
                tags: ["Direcciones"],
                summary: "Obtiene una dirección por id",
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                responses: {
                    200: { description: "Dirección encontrada" },
                    404: { description: "Dirección no encontrada" }
                }
            },
            delete: {
                tags: ["Direcciones"],
                summary: "Elimina una dirección de envío",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                responses: {
                    200: { description: "Dirección eliminada" },
                    400: { description: "Tiene pedidos asociados" },
                    404: { description: "Dirección no encontrada" }
                }
            },
            put: {
                tags: ["Direcciones"],
                summary: "Actualiza una dirección de envío",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: { referencia: "Apto 502", ciudad: "Medellín", es_predeterminada: true }
                        }
                    }
                },
                responses: {
                    200: { description: "Dirección actualizada" },
                    400: { description: "Datos inválidos" },
                    404: { description: "Dirección no encontrada" }
                }
            }
        },
        "/api/carrito-items/{id}": {
            get: {
                tags: ["Carrito"],
                summary: "Obtiene un item del carrito por id",
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                responses: {
                    200: { description: "Item encontrado" },
                    404: { description: "Item no encontrado" }
                }
            },
            delete: {
                tags: ["Carrito"],
                summary: "Elimina un item del carrito",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                responses: {
                    200: { description: "Item eliminado" },
                    404: { description: "Item no encontrado" }
                }
            },
            put: {
                tags: ["Carrito"],
                summary: "Actualiza la cantidad o producto de un item del carrito",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: { cantidad: 5 }
                        }
                    }
                },
                responses: {
                    200: { description: "Item actualizado" },
                    400: { description: "Datos inválidos" },
                    404: { description: "Item o producto no encontrado" }
                }
            }
        },
        "/api/pedidos/{id}": {
            get: {
                tags: ["Pedidos"],
                summary: "Obtiene un pedido por id",
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                responses: {
                    200: { description: "Pedido encontrado con su detalle" },
                    404: { description: "Pedido no encontrado" }
                }
            },
            delete: {
                tags: ["Pedidos"],
                summary: "Elimina un pedido y su detalle",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                responses: {
                    200: { description: "Pedido eliminado" },
                    404: { description: "Pedido no encontrado" }
                }
            },
            put: {
                tags: ["Pedidos"],
                summary: "Actualiza un pedido (estado, dirección, costo de envío o items)",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: {
                                estado: "ENVIADO",
                                costo_envio: 7000,
                                items: [
                                    { id_producto: 1, cantidad: 1 },
                                    { id_producto: 3, cantidad: 2 }
                                ]
                            }
                        }
                    }
                },
                responses: {
                    200: { description: "Pedido actualizado" },
                    400: { description: "Datos inválidos" },
                    404: { description: "Pedido, dirección o producto no encontrado" }
                }
            }
        },
        "/api/resenas": {
            get: {
                tags: ["Reseñas"],
                summary: "Lista todas las reseñas",
                responses: { 200: { description: "Lista de reseñas con usuario y producto" } }
            },
            post: {
                tags: ["Reseñas"],
                summary: "Crea una reseña de un producto",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: {
                                id_usuario: 2,
                                id_producto: 1,
                                calificacion: 5,
                                comentario: "Excelente café"
                            }
                        }
                    }
                },
                responses: {
                    201: { description: "Reseña creada" },
                    400: { description: "Datos inválidos o id relacionado inexistente" }
                }
            }
        },
        "/api/resenas/{id}": {
            get: {
                tags: ["Reseñas"],
                summary: "Obtiene una reseña por id",
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                responses: {
                    200: { description: "Reseña encontrada" },
                    404: { description: "Reseña no encontrada" }
                }
            },
            put: {
                tags: ["Reseñas"],
                summary: "Actualiza una reseña",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            example: { calificacion: 4, comentario: "Muy bueno" }
                        }
                    }
                },
                responses: {
                    200: { description: "Reseña actualizada" },
                    400: { description: "Datos inválidos" },
                    404: { description: "Reseña no encontrada" }
                }
            },
            delete: {
                tags: ["Reseñas"],
                summary: "Elimina una reseña",
                security: [{ bearerAuth: [] }],
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 }
                ],
                responses: {
                    200: { description: "Reseña eliminada" },
                    404: { description: "Reseña no encontrada" }
                }
            }
        }
    },
    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT"
            }
        }
    }
};
