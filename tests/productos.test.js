import assert from "node:assert/strict";
import { test } from "node:test";
import { createServer } from "vite";

test("el selector carga todas las páginas de productos activos", async (context) => {
  const vite = await createServer({
    configFile: false,
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, ws: false },
    appType: "custom",
  });
  context.after(() => vite.close());
  const storage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: () => null },
  });
  context.after(() => {
    if (storage) Object.defineProperty(globalThis, "localStorage", storage);
    else delete globalThis.localStorage;
  });

  const { default: client } = await vite.ssrLoadModule("/src/api/client.js");
  const { listProductosParaVenta } = await vite.ssrLoadModule("/src/api/productos.js");
  const pages = [];
  client.defaults.adapter = async ({ url, params }) => {
    assert.equal(url, "/productos/");
    assert.equal(params.activo, true);
    assert.equal(params.ordering, "id");
    assert.equal(params.page_size, 100);
    pages.push(params.page);
    return {
      data: params.page === 1
        ? { results: Array.from({ length: 100 }, (_, index) => ({ id: index + 1 })), next: "/api/productos/?page=2" }
        : { results: [{ id: 101 }], next: null },
    };
  };
  const productos = await listProductosParaVenta();
  assert.deepEqual(pages, [1, 2]);
  assert.deepEqual(productos.map(({ id }) => id), Array.from({ length: 101 }, (_, index) => index + 1));

  client.defaults.adapter = async () => { throw new Error("API no disponible"); };
  await assert.rejects(listProductosParaVenta(), /API no disponible/);
});
