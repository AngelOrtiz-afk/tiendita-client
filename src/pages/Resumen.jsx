import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listProductos } from "../api/productos";
import { listVentas } from "../api/ventas";
import ErrorMessage from "../components/ErrorMessage";
import Skeleton from "../components/Skeleton";
import { formatCurrency, formatDate } from "../utils/format";

const initialData = {
  totalProductos: 0,
  productosActivos: 0,
  totalStockBajo: 0,
  stockBajo: [],
  totalVentas: 0,
  ultimasVentas: [],
};

export default function Resumen() {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [
        productosResponse,
        activosResponse,
        stockBajoResponse,
        ventasResponse,
        ultimasVentasResponse,
      ] = await Promise.all([
        listProductos(),
        listProductos({ activo: true }),
        listProductos({ stock_max: 10, activo: true, ordering: "stock" }),
        listVentas(),
        listVentas({ ordering: "-fecha", page_size: 5 }),
      ]);

      setData({
        totalProductos: productosResponse.data.count,
        productosActivos: activosResponse.data.count,
        totalStockBajo: stockBajoResponse.data.count,
        stockBajo: stockBajoResponse.data.results,
        totalVentas: ventasResponse.data.count,
        ultimasVentas: ultimasVentasResponse.data.results,
      });
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Resumen</h1>
          <p>Consulta el estado general de tu tienda.</p>
        </div>
      </div>
      {error && <ErrorMessage error={error} onRetry={load} />}
      {loading ? (
        <Skeleton rows={6} />
      ) : (
        <>
          <div className="summary-cards">
            <article className="card summary-card">
              <span>Total de productos</span>
              <strong>{data.totalProductos}</strong>
            </article>
            <article className="card summary-card">
              <span>Productos activos</span>
              <strong>{data.productosActivos}</strong>
            </article>
            <article className="card summary-card">
              <span>Stock bajo</span>
              <strong>{data.totalStockBajo}</strong>
            </article>
            <article className="card summary-card">
              <span>Total de ventas</span>
              <strong>{data.totalVentas}</strong>
            </article>
          </div>
          <div className="summary-tables">
            <section>
              <h2>Stock bajo</h2>
              {data.stockBajo.length === 0 ? (
                <p className="empty">No hay productos con stock bajo.</p>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Producto</th><th>Stock</th><th>Acciones</th></tr></thead>
                    <tbody>
                      {data.stockBajo.map((product) => (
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
              {data.ultimasVentas.length === 0 ? (
                <p className="empty">No hay ventas registradas.</p>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Fecha</th><th>Cliente</th><th>Total</th></tr></thead>
                    <tbody>
                      {data.ultimasVentas.map((sale) => (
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
    </section>
  );
}
