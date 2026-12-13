import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getResumen } from "../api/resumen";
import AnalisisNegocio from "../components/AnalisisNegocio";
import ErrorMessage from "../components/ErrorMessage";
import MetricChart from "../components/MetricChart";
import Skeleton from "../components/Skeleton";
import { formatCurrency, formatDate } from "../utils/format";

const emptyDates = { fecha_desde: "", fecha_hasta: "" };
const formatNumber = new Intl.NumberFormat("es-CL").format;

function metricRows(items, key, label, value) {
  return items.map((item) => ({ key: item[key], label: label(item), value: item[value] }));
}

function DashboardMetrics({ data }) {
  const { indicadores, ventas_por_fecha, productos_mas_vendidos, stock_disponible } = data;
  const summary = [
    ["Ingresos del período", formatCurrency(indicadores.ingresos)],
    ["Ventas del período", formatNumber(indicadores.ventas)],
    ["Total de productos", formatNumber(indicadores.productos)],
    ["Productos activos", formatNumber(indicadores.productos_activos)],
    ["Productos con stock bajo", formatNumber(indicadores.productos_stock_bajo)],
  ];
  const dateLabel = ({ dia }) => dia.split("-").reverse().join("/");

  return (
    <>
      <div className="dashboard-indicators">
        {summary.map(([label, value]) => (
          <article key={label} className="card summary-card">
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className="dashboard-charts">
        <MetricChart title="Ventas por fecha" description="Ventas registradas en cada día con actividad."
          rows={metricRows(ventas_por_fecha, "dia", dateLabel, "ventas")}
          unit="Ventas" format={formatNumber} color="sales" />
        <MetricChart title="Ingresos por fecha" description="Total vendido por día en pesos chilenos."
          rows={metricRows(ventas_por_fecha, "dia", dateLabel, "ingresos")}
          unit="Ingresos" format={formatCurrency} color="revenue" />
        <MetricChart title="Productos más vendidos" description="Hasta 10 productos con más unidades vendidas en el período."
          rows={metricRows(productos_mas_vendidos, "producto_id", (item) => item.producto__nombre, "unidades")}
          unit="Unidades vendidas" format={formatNumber} color="demand" horizontal />
        <MetricChart title="Stock disponible" description="Stock actual de hasta 10 productos activos, ordenados de menor a mayor."
          rows={metricRows(stock_disponible, "id", (item) => item.nombre, "stock")}
          unit="Unidades disponibles" format={formatNumber} color="stock" horizontal />
      </div>
    </>
  );
}

export default function Resumen() {
  const [draft, setDraft] = useState(emptyDates);
  const [filters, setFilters] = useState(emptyDates);
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
    getResumen(params, controller.signal)
      .then(({ data }) => { if (!controller.signal.aborted) setData(data); })
      .catch((err) => { if (!controller.signal.aborted) setError(err); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [filters, attempt]);

  const invalidRange = draft.fecha_desde && draft.fecha_hasta && draft.fecha_desde > draft.fecha_hasta;

  return (
    <section className="page dashboard">
      <div className="page-heading">
        <div>
          <h1>Resumen del negocio</h1>
          <p>Consulta las ventas, los ingresos y el inventario de La Tiendita.</p>
        </div>
      </div>
      <form className="card dashboard-filters" onSubmit={(event) => {
        event.preventDefault();
        if (!invalidRange) setFilters({ ...draft });
      }}>
        <label>Desde
          <input type="date" value={draft.fecha_desde}
            onChange={(event) => setDraft({ ...draft, fecha_desde: event.target.value })} />
        </label>
        <label>Hasta
          <input type="date" value={draft.fecha_hasta}
            onChange={(event) => setDraft({ ...draft, fecha_hasta: event.target.value })} />
        </label>
        <button className="primary" disabled={Boolean(invalidRange)}>Aplicar fechas</button>
        <button type="button" className="dashboard-reset" onClick={() => {
          setDraft(emptyDates);
          setFilters({ ...emptyDates });
        }}>Limpiar</button>
        {invalidRange && <p className="dashboard-filter-error" role="alert">La fecha final debe ser igual o posterior a la inicial.</p>}
      </form>
      <AnalisisNegocio key={`${filters.fecha_desde}:${filters.fecha_hasta}`} filtros={filters} />
      <div aria-busy={loading}>
        {error && <ErrorMessage error={error} onRetry={() => setAttempt(attempt + 1)} />}
        {loading && <div role="status"><span className="dashboard-loading">Cargando métricas…</span><Skeleton rows={6} /></div>}
        {!loading && !error && data && (
          <>
            <DashboardMetrics data={data} />
            <div className="summary-tables">
              <section>
                <h2>Stock bajo</h2>
                {data.stock_bajo.length === 0 ? <p className="empty">No hay productos con stock bajo.</p> : (
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>Producto</th><th>Stock</th><th>Acciones</th></tr></thead>
                      <tbody>
                        {data.stock_bajo.map((product) => (
                          <tr key={product.id}>
                            <td data-label="Producto">{product.nombre}</td>
                            <td data-label="Stock">{product.stock}</td>
                            <td data-label="Acciones"><Link className="table-action" to={`/productos/${product.id}/editar`}>Editar</Link></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
              <section>
                <h2>Últimas ventas</h2>
                {data.ultimas_ventas.length === 0 ? <p className="empty">No hay ventas en el período.</p> : (
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>Fecha</th><th>Cliente</th><th>Total</th></tr></thead>
                      <tbody>
                        {data.ultimas_ventas.map((sale) => (
                          <tr key={sale.id}>
                            <td data-label="Fecha">{formatDate(sale.fecha)}</td>
                            <td data-label="Cliente">{sale.cliente || "Sin cliente"}</td>
                            <td data-label="Total">{formatCurrency(sale.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
