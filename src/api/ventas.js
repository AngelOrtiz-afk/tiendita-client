import client from "./client";

export const listVentas = (params) => client.get("/ventas/", { params });
export const getVenta = (id) => client.get(`/ventas/${id}/`);
export const createVenta = (data) => client.post("/ventas/", data);
export const deleteVenta = (id) => client.delete(`/ventas/${id}/`);
