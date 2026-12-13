import client from "./client";

export const getResumen = (params, signal) => client.get("/resumen/", { params, signal });

export const generarAnalisis = (periodo, signal) =>
  client.post("/resumen/analisis/", periodo, { signal, timeout: 18000 });
