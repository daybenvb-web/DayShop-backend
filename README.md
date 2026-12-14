# DayShop API

Backend de tienda construido con **Node.js, Express 5, Prisma 7, PostgreSQL (Neon), Zod y JWT**. Incluye autenticación por roles, CRUD completo, paginación con filtros, relaciones 1:N, documentación Swagger y colección Postman con tests automatizados.

## Stack

- Node.js >= 22.18
- Express 5
- Prisma 7 + `@prisma/adapter-neon`
- PostgreSQL (Neon)
- Zod (validación)
- JWT (autenticación) y bcrypt (hash de contraseñas)
- Swagger UI
- Postman + Newman

## Requisitos

1. Node.js 22.18 o superior.
2. Base de datos PostgreSQL/Neon.
3. Variables de entorno configuradas (ver `.env.example`).

## Variables de entorno

Copia `.env.example` a `.env` y completa los valores:

```env
PORT=3000
DATABASE_URL=
DATABASE_URL_UNPOOLED=
JWT_SECRET=
```

| Variable | Uso |
|---|---|
| `PORT` | Puerto local. En Render se inyecta automáticamente. |
| `DATABASE_URL` | Cadena **pooled** de Neon. La usa la API en runtime con `PrismaNeon`. |
| `DATABASE_URL_UNPOOLED` | Cadena **directa** de Neon. La usan `prisma generate` y `prisma migrate deploy`. |
| `JWT_SECRET` | Secreto para firmar/verificar tokens JWT. |

`.env` está ignorado por Git. Solo `.env.example` se versiona.

## Instalación y ejecución local

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm start
```

La API queda en `http://localhost:3000` y Swagger en `http://localhost:3000/api-docs`.

### Scripts disponibles

| Script | Descripción |
|---|---|
| `npm start` | Inicia el servidor |
| `npm run db:push` | Sincroniza el esquema con la base de datos |
| `npm run db:generate` | Genera el cliente Prisma |
| `npm run db:seed` | Carga datos de ejemplo (borra los existentes) |
| `npm run db:studio` | Abre Prisma Studio |

## Usuarios del seed

| Correo | Contraseña | Rol |
|---|---|---|
| `admin@tienda.com` | `Admin123*` | ADMIN |
| `ardey@example.com` | `Cliente123*` | CLIENTE |

## Autenticación y permisos

1. `POST /api/auth/login` devuelve un JWT con `{ id, rol }` y expiración de 2 horas.
2. Envía el token protegido así: `Authorization: Bearer <token>`.
3. `auth.js` responde **401** si falta el token o es inválido.
4. `permitir.js` responde **403** si el rol no está autorizado.

Matriz de permisos de escritura:

| Recurso | ADMIN | CLIENTE |
|---|---|---|
| Productos | ✅ | ❌ |
| Categorías | ✅ | ❌ |
| Usuarios | ✅ | ❌ |
| Direcciones de envío | ✅ | ✅ |
| Carrito | ✅ | ✅ |
| Pedidos (crear) | ✅ | ✅ |
| Pedidos (actualizar/eliminar) | ✅ | ❌ |
| Reseñas | ✅ | ✅ |

Todos los listados (`GET`) son públicos.

## Endpoints

Los listados aceptan `page` y `limit` (máximo 50) y devuelven:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0,
    "hasNextPage": false,
    "hasPrevPage": false
  }
}
```

| Recurso | Listado y filtros | Detalle | Escritura |
|---|---|---|---|
| Productos | `GET /api/productos?page=&limit=&id_categoria=&nombre=&disponible=` | `GET /api/productos/:id` | `POST`, `PUT`, `DELETE` (ADMIN) |
| Categorías | `GET /api/categorias?page=&limit=&nombre=&activa=` | `GET /api/categorias/:id` | `POST`, `PUT`, `DELETE` (ADMIN) |
| Usuarios | `GET /api/usuarios?page=&limit=&rol=&correo=&nombre_completo=` | `GET /api/usuarios/:id` | `POST`, `PUT`, `DELETE` (ADMIN) |
| Direcciones | `GET /api/direcciones-envio?page=&limit=&id_usuario=&ciudad=` | `GET /api/direcciones-envio/:id` | `POST`, `PUT`, `DELETE` (ADMIN/CLIENTE) |
| Carrito | `GET /api/carrito-items?page=&limit=&id_usuario=&id_producto=` | `GET /api/carrito-items/:id` | `POST`, `PUT`, `DELETE` (ADMIN/CLIENTE) |
| Pedidos | `GET /api/pedidos?page=&limit=&id_usuario=&estado=` | `GET /api/pedidos/:id` | `POST` (ADMIN/CLIENTE), `PUT`/`DELETE` (ADMIN) |
| Reseñas | `GET /api/resenas?page=&limit=&id_usuario=&id_producto=&calificacion=` | `GET /api/resenas/:id` | `POST`, `PUT`, `DELETE` (ADMIN/CLIENTE) |
| Auth | — | — | `POST /api/auth/registro`, `POST /api/auth/login` |
| General | `GET /api/saludo`, `GET /api/yo`, `GET /api/edad/:anio`, `GET /api/db-health` | — | — |

### Errores

- **400**: datos inválidos (Zod), id inválido o llave foránea inválida/en uso (`P2003`).
- **401**: token faltante, inválido o expirado.
- **403**: rol sin permiso.
- **404**: recurso no encontrado.
- **409**: registro duplicado.

El manejador global de errores convierte `P2003` en **400** y nunca en 500.

## Relaciones

El esquema Prisma incluye migraciones y relaciones 1:N:

- `usuarios` 1:N `resenas`
- `productos` 1:N `resenas`
- `usuarios` 1:N `direcciones_envio`, `carrito_items`, `pedidos`
- `productos` 1:N `carrito_items`, `detalle_pedido`, `resenas`
- `pedidos` 1:N `detalle_pedido`

Los controladores usan `include` para devolver relaciones (`categoria`, `usuario`, `producto`, `detalle_pedido`, etc.).

## Swagger

Documentación interactiva en `/api-docs`. Incluye todos los endpoints, ejemplos de request/response, errores 400/401/403/404 y el esquema de seguridad `bearerAuth` en las rutas protegidas.

## Postman y Newman

La colección está en `postman/`:

- `DayShop_API.postman_collection.json`
- `Local.postman_environment.json`
- `Render.postman_environment.json`

Incluye carpetas por recurso, login con guardado automático de `tokenAdmin` y `tokenUsuario`, los 9 tests mínimos sobre Productos y verificaciones de paginación/filtros en todos los listados.

Ejecución local:

```bash
npx newman run postman/DayShop_API.postman_collection.json -e postman/Local.postman_environment.json
```

Ejecución contra Render:

```bash
npx newman run postman/DayShop_API.postman_collection.json -e postman/Render.postman_environment.json
```

Reemplaza `https://tu-app.onrender.com` en el entorno Render por la URL real.

## Despliegue en Render

El repositorio incluye `render.yaml` con el Blueprint del servicio. También puedes configurarlo manualmente:

| Campo | Valor |
|---|---|
| Build Command | `npm install && npx prisma generate && npx prisma migrate deploy` |
| Start Command | `npm start` |
| Node version | 22.18 o superior (`engines.node`) |

Variables en el panel **Environment** de Render:

| Key | Valor |
|---|---|
| `DATABASE_URL` | Cadena pooled de Neon (host con `-pooler`) |
| `DATABASE_URL_UNPOOLED` | Cadena directa de Neon (host sin `-pooler`) |
| `JWT_SECRET` | Secreto largo y aleatorio |
| `NODE_ENV` | `production` |

No configures `PORT`: Render lo inyecta automáticamente.

Después del primer despliegue, ejecuta el seed una vez desde la Shell de Render (borra los datos existentes):

```bash
npm run db:seed
```

## Estructura

```text
index.js
prisma.config.ts
seed.js
render.yaml
prisma/
  migrations/
    schema.prisma
docs/
  openapi.js
src/
  controllers/
  middlewares/
  routes/
  schemas/
  utils/
generated/
postman/
```
