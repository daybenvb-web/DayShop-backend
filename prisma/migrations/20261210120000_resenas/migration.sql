-- Tarea: migración del nuevo recurso "resenas" (relación 1:N con usuarios y productos)

-- CreateTable
CREATE TABLE "resenas" (
    "id_resena" SERIAL NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "id_producto" INTEGER NOT NULL,
    "calificacion" SMALLINT NOT NULL,
    "comentario" TEXT,
    "creada_en" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "resenas_pkey" PRIMARY KEY ("id_resena")
);

-- CreateIndex
CREATE INDEX "resenas_id_usuario_idx" ON "resenas"("id_usuario");

-- CreateIndex
CREATE INDEX "resenas_id_producto_idx" ON "resenas"("id_producto");

-- CreateIndex
CREATE UNIQUE INDEX "resenas_id_usuario_id_producto_key" ON "resenas"("id_usuario", "id_producto");

-- AddForeignKey
ALTER TABLE "resenas" ADD CONSTRAINT "resenas_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "usuarios"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resenas" ADD CONSTRAINT "resenas_id_producto_fkey" FOREIGN KEY ("id_producto") REFERENCES "productos"("id_producto") ON DELETE RESTRICT ON UPDATE CASCADE;
