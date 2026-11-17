import React from "react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteVenta, listVentas } from "../api/ventas";
import ConfirmDialog from "../components/ConfirmDialog";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import Pagination from "../components/Pagination";
import Skeleton from "../components/Skeleton";
import { formatCurrency, formatDate } from "../utils/format";

export default function Ventas() {
  const [data, setData] = useState({ results: [] }); const [page, setPage] = useState(1); const [open, setOpen] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState(null); const [success, setSuccess] = useState(null); const [deleteDialog, setDeleteDialog] = useState(null); const [deleting, setDeleting] = useState(null);
  const load = useCallback(async () => { setLoading(true); try { const { data: result } = await listVentas({ page }); setData(result); setError(null); } catch (err) { setError(err); } finally { setLoading(false); } }, [page]);
  useEffect(() => { load(); }, [load]);
  function requestRemove(sale) { setDeleteDialog(sale); setError(null); setSuccess(null); }
  async function remove() {
    if (!deleteDialog) return;
    const sale = deleteDialog;
    setDeleting(sale.id); setError(null); setSuccess(null);
    try { await deleteVenta(sale.id); await load(); setSuccess("Venta eliminada correctamente; stock repuesto."); setDeleteDialog(null); }
    catch (err) { setError(err); setDeleteDialog(null); } finally { setDeleting(null); }
  }
  return <section className="page"><div className="page-heading"><div><h1>Ventas</h1><p>Consulta las ventas registradas.</p></div><Link className="primary button" to="/ventas/nueva">Nueva venta</Link></div>{error && <ErrorMessage error={error} onRetry={load} />}{success && <div className="success-message" role="status">{success}</div>}
    {loading ? <Skeleton /> : data.results.length === 0 ? <p className="empty">No hay ventas todavía.</p> : <div className="table-wrap"><table><thead><tr><th>Fecha</th><th>Cliente</th><th>Total</th><th>Detalles</th><th>Acciones</th></tr></thead><tbody>{data.results.map((sale) => <tr key={sale.id}><td data-label="Fecha">{formatDate(sale.fecha)}</td><td data-label="Cliente">{sale.cliente || "Sin cliente"}</td><td data-label="Total">{formatCurrency(sale.total)}</td><td data-label="Detalles"><button className="link-button" onClick={() => setOpen(open === sale.id ? null : sale.id)}>{open === sale.id ? "Ocultar" : "Ver detalles"}</button>{open === sale.id && <ul className="details">{sale.detalles.map((detail) => <li key={detail.id}>{detail.producto} · {detail.cantidad} × {formatCurrency(detail.precio_unitario)} = {formatCurrency(detail.subtotal)}</li>)}</ul>}</td><td data-label="Acciones"><button className="table-action danger" disabled={deleting === sale.id} onClick={() => requestRemove(sale)}>{deleting === sale.id ? <Loader /> : "Eliminar"}</button></td></tr>)}</tbody></table></div>}
    <ConfirmDialog
      open={Boolean(deleteDialog)}
      title="Eliminar venta"
      message={`¿Eliminar la venta de ${deleteDialog?.cliente || "este cliente"}? Esta acción no se puede deshacer. El stock se repondrá.`}
      confirmLabel="Eliminar"
      pending={Boolean(deleteDialog && deleting === deleteDialog.id)}
      onCancel={() => { if (!deleting) setDeleteDialog(null); }}
      onConfirm={remove}
    />
    <Pagination page={page} hasNext={Boolean(data.next)} hasPrevious={Boolean(data.previous)} onChange={setPage} /></section>;
}
