import "dotenv/config";
import crypto from "node:crypto";
import prisma from "./src/prisma.js";

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

async function main() {
  await prisma.$transaction([
    prisma.resenas.deleteMany(),
    prisma.detalle_pedido.deleteMany(),
    prisma.pedidos.deleteMany(),
    prisma.carrito_items.deleteMany(),
    prisma.productos.deleteMany(),
    prisma.categorias.deleteMany(),
    prisma.direcciones_envio.deleteMany(),
    prisma.usuarios.deleteMany(),
  ]);

  const admin = await prisma.usuarios.create({
    data: {
      nombre_completo: "Administrador General",
      correo: "admin@tienda.com",
      password_hash: hashPassword("Admin123*"),
      telefono: "3001234567",
      rol: "ADMIN",
    },
  });

  const cliente = await prisma.usuarios.create({
    data: {
      nombre_completo: "Ardey Pérez",
      correo: "ardey@example.com",
      password_hash: hashPassword("Cliente123*"),
      telefono: "3009876543",
      rol: "CLIENTE",
    },
  });

  const casa = await prisma.direcciones_envio.create({
    data: {
      id_usuario: cliente.id_usuario,
      etiqueta: "Casa",
      direccion_linea: "Calle 123 #45-67",
      referencia: "Frente al parque",
      ciudad: "Bogotá",
      es_predeterminada: true,
    },
  });

  await prisma.direcciones_envio.create({
    data: {
      id_usuario: cliente.id_usuario,
      etiqueta: "Oficina",
      direccion_linea: "Carrera 10 #20-30",
      referencia: "Torre B, piso 4",
      ciudad: "Medellín",
      es_predeterminada: false,
    },
  });

  const bebidas = await prisma.categorias.create({
    data: {
      nombre: "Bebidas",
      descripcion: "Bebidas frías y calientes",
    },
  });

  const snacks = await prisma.categorias.create({
    data: {
      nombre: "Snacks",
      descripcion: "Pasabocas y mecato",
    },
  });

  const postres = await prisma.categorias.create({
    data: {
      nombre: "Postres",
      descripcion: "Dulces y postres",
    },
  });

  const productos = await Promise.all([
    prisma.productos.create({
      data: {
        id_categoria: bebidas.id_categoria,
        nombre: "Café americano",
        descripcion: "Café negro de 12 oz",
        precio: 4500,
        stock: 100,
      },
    }),
    prisma.productos.create({
      data: {
        id_categoria: bebidas.id_categoria,
        nombre: "Jugo de naranja",
        descripcion: "Jugo natural de 16 oz",
        precio: 6000,
        stock: 50,
      },
    }),
    prisma.productos.create({
      data: {
        id_categoria: snacks.id_categoria,
        nombre: "Papas fritas",
        descripcion: "Bolsa de papas naturales",
        precio: 3500,
        stock: 80,
      },
    }),
    prisma.productos.create({
      data: {
        id_categoria: snacks.id_categoria,
        nombre: "Maní salado",
        descripcion: "Porción de maní tostado",
        precio: 2500,
        stock: 60,
      },
    }),
    prisma.productos.create({
      data: {
        id_categoria: postres.id_categoria,
        nombre: "Brownie de chocolate",
        descripcion: "Brownie con nueces",
        precio: 5500,
        stock: 30,
      },
    }),
    prisma.productos.create({
      data: {
        id_categoria: postres.id_categoria,
        nombre: "Cheesecake",
        descripcion: "Porción de cheesecake de fresa",
        precio: 7500,
        stock: 25,
      },
    }),
  ]);

  await prisma.carrito_items.createMany({
    data: [
      {
        id_usuario: cliente.id_usuario,
        id_producto: productos[0].id_producto,
        cantidad: 2,
      },
      {
        id_usuario: cliente.id_usuario,
        id_producto: productos[4].id_producto,
        cantidad: 1,
      },
    ],
  });

  const items = [
    { producto: productos[1], cantidad: 2 },
    { producto: productos[2], cantidad: 3 },
  ];

  const subtotal = items.reduce(
    (acc, item) => acc + Number(item.producto.precio) * item.cantidad,
    0
  );
  const costoEnvio = 5000;

  await prisma.pedidos.create({
    data: {
      id_usuario: cliente.id_usuario,
      id_direccion: casa.id_direccion,
      subtotal,
      costo_envio: costoEnvio,
      total: subtotal + costoEnvio,
      estado: "PENDIENTE",
      detalle_pedido: {
        create: items.map((item) => ({
          id_producto: item.producto.id_producto,
          cantidad: item.cantidad,
          precio_unitario: item.producto.precio,
        })),
      },
    },
  });

  console.log("Seed completado:");
  console.log(`- Usuarios: admin (${admin.correo}) y cliente (${cliente.correo})`);
  console.log(`- Categorías: 3`);
  console.log(`- Productos: ${productos.length}`);
  console.log("- Direcciones, carrito y 1 pedido de ejemplo");

  await prisma.resenas.createMany({
    data: [
      {
        id_usuario: cliente.id_usuario,
        id_producto: productos[0].id_producto,
        calificacion: 5,
        comentario: "Excelente café, muy aromático.",
      },
      {
        id_usuario: cliente.id_usuario,
        id_producto: productos[4].id_producto,
        calificacion: 4,
        comentario: "El brownie estaba delicioso.",
      },
      {
        id_usuario: admin.id_usuario,
        id_producto: productos[5].id_producto,
        calificacion: 5,
        comentario: "El cheesecake es mi favorito.",
      },
    ],
  });
  console.log("- Reseñas: 3 de ejemplo");
}

main()
  .catch((error) => {
    console.error("Error en el seed:", error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
