import client from "./client";

export const listProductos = (params) => client.get("/productos/", { params });
export const getProducto = (id) => client.get(`/productos/${id}/`);
export const createProducto = (data) => client.post("/productos/", data);
export const updateProducto = (id, data) => client.patch(`/productos/${id}/`, data);
export const deleteProducto = (id) => client.delete(`/productos/${id}/`);
