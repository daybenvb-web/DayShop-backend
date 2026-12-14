import "dotenv/config";
import express from "express";
import swaggerUi from "swagger-ui-express";
import openapi from "./docs/openapi.js";
import prisma from "./src/prisma.js";
import authRoutes from "./src/routes/auth.routes.js";
import productosRoutes from "./src/routes/productos.routes.js";
import categoriasRoutes from "./src/routes/categorias.routes.js";
import usuariosRoutes from "./src/routes/usuarios.routes.js";
import direccionesRoutes from "./src/routes/direcciones.routes.js";
import carritoRoutes from "./src/routes/carrito.routes.js";
import pedidosRoutes from "./src/routes/pedidos.routes.js";
// Tarea: importar las rutas del nuevo recurso "resenas"
import resenasRoutes from "./src/routes/resenas.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;
// Tarea: registrar las rutas de resenas junto al resto de routers
const routers = [authRoutes, productosRoutes, categoriasRoutes, usuariosRoutes, direccionesRoutes, carritoRoutes, pedidosRoutes, resenasRoutes];

app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapi));
app.get("/", (req, res) => res.redirect("/api-docs"));
routers.forEach((router) => app.use(router));

app.get("/api/saludo", (req, res) => res.json({ mensaje: "Hola desde mi API" }));
app.get("/api/yo", (req, res) => res.json({ nombre: "Ardey", carrera: "Ingeniería de Software" }));
app.get("/api/edad/:anio", (req, res) => {
  const anio = Number(req.params.anio);
  const actual = new Date().getFullYear();
  if (!Number.isInteger(anio) || anio < 1900 || anio > actual) return res.status(400).json({ error: "El año de nacimiento debe ser un número válido" });
  res.json({ año: anio, edad: actual - anio });
});
app.get("/api/db-health", async (req, res) => {
  try { const rows = await prisma.$queryRaw`SELECT NOW() AS ahora`; res.json({ ok: true, ahora: rows[0].ahora }); }
  catch (error) { res.status(500).json({ ok: false, error: error.message }); }
});

app.use((req, res) => res.status(404).json({ error: "Ruta no encontrada" }));
app.use((err, req, res, next) => {
  console.error(err);

  // Llave foránea inválida o registro relacionado en uso: nunca 500
  if (err.code === "P2003") {
    return res.status(400).json({
      error: "Llave foránea inválida: el registro relacionado no existe o está en uso",
      detalle: err.meta?.field_name || err.message,
    });
  }

  // Registro no encontrado en operaciones de Prisma
  if (err.code === "P2025") {
    return res.status(404).json({
      error: "Registro no encontrado",
      detalle: err.message,
    });
  }

  // Restricción única duplicada
  if (err.code === "P2002") {
    return res.status(409).json({
      error: "El registro ya existe",
      detalle: err.meta?.target || err.message,
    });
  }

  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 ? "Error interno del servidor" : err.message,
    ...(err.detalles ? { detalles: err.detalles } : {}),
    ...(status !== 500 ? { detalle: err.message } : {}),
  });
});
app.listen(PORT, () => console.log("API lista"));
