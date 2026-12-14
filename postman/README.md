# Postman - DayShop API

Colección de pruebas de la API con los 9 tests mínimos sobre el recurso **Productos**.

## Archivos

| Archivo | Uso |
|---|---|
| `DayShop_API.postman_collection.json` | Colección completa con carpetas por recurso |
| `Local.postman_environment.json` | Entorno para `http://localhost:3000` |
| `Render.postman_environment.json` | Entorno para la URL pública de Render |
| `evidence/` | Capturas y reporte HTML generados por el Runner |

## Requisitos previos

1. Base de datos con el seed aplicado. Usuarios:
   - `admin@tienda.com` / `Admin123*` (rol ADMIN)
   - `ardey@example.com` / `Cliente123*` (rol CLIENTE)
2. Variables de entorno del backend configuradas (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `JWT_SECRET`).
3. API en ejecución (local o Render).

Para cargar el seed contra la base de datos que uses:

```powershell
$env:DATABASE_URL="postgresql://..."
$env:DATABASE_URL_UNPOOLED="postgresql://..."
npm run db:push
npm run db:seed
```

## Ejecutar en Local

1. Inicia el backend: `npm start`.
2. En Postman importa la colección y el entorno `Local`.
3. Selecciona el entorno `Local` arriba a la derecha.
4. Abre el Runner, selecciona la colección completa y ejecuta.

## Ejecutar contra Render

1. Edita `Render.postman_environment.json` o el entorno en Postman y reemplaza
   `https://tu-app.onrender.com` por la URL real del servicio.
2. Verifica que Render tenga las mismas variables de entorno y que la base de datos
   tenga el seed aplicado.
3. Haz un primer request manual (por ejemplo `GET {{baseUrl}}/api/saludo`) para
   despertar el servicio gratuito de Render.
4. En Postman selecciona el entorno `Render` y ejecuta la colección completa en el Runner.

### Con Newman

```powershell
npx newman run postman/DayShop_API.postman_collection.json `
  -e postman/Render.postman_environment.json `
  --reporters cli,html `
  --reporter-html-export postman/evidence/render-report.html
```

## Orden y contenido de los 9 tests

| # | Carpeta | Caso | Resultado esperado |
|---|---|---|---|
| 1 | Auth | Login ADMIN | 200 y guarda `tokenAdmin` |
| 2 | Auth | Login CLIENTE | 200 y guarda `tokenUsuario` e `idUsuario` |
| 3 | Productos | Crear sin token | 401 |
| 4 | Productos | Crear con token CLIENTE | 403 |
| 5 | Productos | Crear con datos inválidos (ADMIN) | 400 con `detalles` |
| 6 | Productos | Crear con datos válidos (ADMIN) | 200 y guarda `productoId` |
| 7 | Productos | Obtener producto existente | 200 |
| 8 | Productos | Obtener producto inexistente | 404 |
| 9 | Productos | Eliminar producto (ADMIN) | 204 |

Además, cada carpeta de recurso incluye un test de **listado paginado con filtro**
(`?page=1&limit=2&...`) que valida `data`, `meta` y que el filtro se aplique.
Esto cubre el criterio de paginación y filtros del proyecto.

| Carpeta | Filtro validado |
|---|---|
| Productos | `nombre=a` |
| Categorías | `activa=true` |
| Usuarios | `rol=ADMIN` |
| Direcciones de envío | `id_usuario` |
| Carrito | `id_usuario` |
| Pedidos | `estado=PENDIENTE` |
| Reseñas | `id_usuario` |

> Nota: `POST /api/productos` hoy responde `200` (no `201`), por eso el test 6
> valida `200`. Si más adelante cambias el controlador a `201`, actualiza ese test.

## Evidencia

1. Ejecuta el Runner contra Render y confirma que la pestaña **Tests** muestre todo en verde.
2. Toma una captura de pantalla y guárdala en `postman/evidence/`.
3. Opcionalmente conserva el reporte HTML generado por Newman en la misma carpeta.

## Solución de problemas

- **ENOTFOUND / Could not resolve host**: no seleccionaste un entorno o `baseUrl` está vacío.
- **401 en los tests protegidos**: el login falló; revisa que el seed esté cargado y las credenciales.
- **403 inesperado**: el token usado no es del rol ADMIN para las escrituras de Productos.
- **500 en el test 6**: revisa `JWT_SECRET` y la conexión a la base de datos en Render.
- **Render tarda en responder**: el plan gratuito se suspende por inactividad; ejecuta un request manual primero.
