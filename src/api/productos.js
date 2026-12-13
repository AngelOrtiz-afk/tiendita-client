import client from "./client";

export const listProductos = (params) => client.get("/productos/", { params });

export async function listProductosParaVenta({ signal } = {}) {
  const productos = [];
  let page = 1;
  let hasNextPage;
  do {
    const { data } = await client.get("/productos/", {
      params: { activo: true, ordering: "id", page_size: 100, page },
      signal,
    });
    productos.push(...data.results);
    hasNextPage = Boolean(data.next);
    page += 1;
  } while (hasNextPage);
  return productos;
}

export const getProducto = (id) => client.get(`/productos/${id}/`);
export const createProducto = (data) => client.post("/productos/", data);
export const updateProducto = (id, data) => client.patch(`/productos/${id}/`, data);
export const deleteProducto = (id) => client.delete(`/productos/${id}/`);
