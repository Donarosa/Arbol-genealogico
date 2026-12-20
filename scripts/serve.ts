#!/usr/bin/env bun
/**
 * Servidor local sin dependencias para previsualizar el Archivo Familiar en dist/
 */
import { join } from "path";

const DIST = join(import.meta.dir, "..");
const PORT = Number(process.env.PORT ?? 4321);

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === "/") pathname = "/index.html";
    if (!pathname.includes(".")) pathname = `${pathname}.html`;

    const filePath = join(DIST, pathname);
    const file = Bun.file(filePath);
    if (await file.exists()) {
      return new Response(file);
    }
    return new Response("Página no encontrada", { status: 404 });
  },
});

console.log(`🌿 Archivo Familiar Villarruel Palladino corriendo en http://localhost:${server.port}`);
