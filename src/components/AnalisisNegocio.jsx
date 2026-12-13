import React, { useEffect, useRef, useState } from "react";
import { generarAnalisis } from "../api/resumen";

const secciones = [
  ["ventas", "Ventas"],
  ["inventario", "Inventario"],
  ["stock_bajo", "Stock bajo"],
];

export default function AnalisisNegocio({ filtros }) {
  const [analisis, setAnalisis] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const solicitud = useRef(null);

  useEffect(() => () => solicitud.current?.abort(), []);

  async function analizar() {
    if (solicitud.current) return;
    const controller = new AbortController();
    solicitud.current = controller;
    setCargando(true);
    setError("");
    setAnalisis(null);
    try {
      const periodo = Object.fromEntries(Object.entries(filtros).filter(([, valor]) => valor));
      const { data } = await generarAnalisis(periodo, controller.signal);
      if (!controller.signal.aborted) setAnalisis(data);
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err.response?.data?.detail || "No fue posible obtener el análisis.");
      }
    } finally {
      solicitud.current = null;
      if (!controller.signal.aborted) setCargando(false);
    }
  }

  return (
    <section className="card dashboard-analysis" aria-labelledby="analysis-title">
      <div className="dashboard-analysis-heading">
        <h2 id="analysis-title">Análisis con Gemini</h2>
        <button type="button" className="primary" onClick={analizar} disabled={cargando}>
          Generar análisis
        </button>
      </div>
      <div role="status">{cargando && "Analizando las métricas del período…"}</div>
      {error && <p role="alert" className="dashboard-filter-error">{error}</p>}
      {analisis && (
        <>
          <div className="dashboard-analysis-grid">
            {secciones.map(([clave, titulo]) => (
              <div key={clave}>
                <h3>{titulo}</h3>
                <p>{analisis[clave]}</p>
              </div>
            ))}
          </div>
          <h3>Reposición sugerida</h3>
          {analisis.reposicion.length ? (
            <ul>
              {analisis.reposicion.map((fila) => (
                <li key={fila.producto_id}>
                  <strong>{fila.producto}</strong> · {fila.unidades_sugeridas} unidades sugeridas
                  {" · "}Prioridad {fila.prioridad} · Stock actual: {fila.stock_actual}
                  <p>{fila.motivo}</p>
                </li>
              ))}
            </ul>
          ) : <p>No hay sugerencias de reposición para este período.</p>}
        </>
      )}
    </section>
  );
}
