import React from "react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteProducto, listProductos, updateProducto } from "../api/productos";
import ConfirmDialog from "../components/ConfirmDialog";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import Pagination from "../components/Pagination";
import Skeleton from "../components/Skeleton";
import { formatCurrency } from "../utils/format";

export default function Productos() {
  const [data, setData] = useState({ results: [], count: 0 });
  const [page, setPage] = useState(1); const [search, setSearch] = useState("");
  const [activo, setActivo] = useState(""); const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); const [success, setSuccess] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { const response = await listProductos({ page, search, ordering: "-id", ...(activo && { activo }) }); setData(response.data); }
    catch (err) { setError(err); } finally { setLoading(false); }
  }, [page, search, activo]);
  useEffect(() => { load(); }, [load]);
  function requestRemove(product) {
    setDeleteDialog({ product, mode: "delete" });
    setError(null); setSuccess(null);
  }
  async function confirmDelete() {
    const product = deleteDialog?.product;
    if (!product) return;
    setDeleting(product.id); setError(null); setSuccess(null);
    try { await deleteProducto(product.id); await load(); setSuccess("Producto eliminado correctamente."); setDeleteDialog(null); }
    catch (err) {
      if (err.response?.status === 409) {
        setDeleteDialog({ product, mode: "deactivate", message: err.response.data.detail || "El producto tiene ventas asociadas." });
      } else {
        setError(err); setDeleteDialog(null);
      }
    } finally { setDeleting(null); }
  }
  async function deactivate(product) {
    setDeleting(product.id); setError(null); setSuccess(null);
    try { await updateProducto(product.id, { activo: false }); await load(); setSuccess("Producto desactivado correctamente."); setDeleteDialog(null); }
    catch (err) { setError(err); setDeleteDialog(null); } finally { setDeleting(null); }
  }
  async function confirmDialogAction() {
    if (deleteDialog?.mode === "deactivate") await deactivate(deleteDialog.product);
    else await confirmDelete();
  }
  return <section className="page"><div className="page-heading"><div><h1>Productos</h1><p>Gestiona tu inventario.</p></div><Link className="primary button" to="/productos/nuevo">Nuevo producto</Link></div>
    <div className="filters card"><label>Buscar<input value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} placeholder="Nombre o descripción" /></label><label>Estado<select value={activo} onChange={(e) => { setPage(1); setActivo(e.target.value); }}><option value="">Todos</option><option value="true">Activos</option><option value="false">Inactivos</option></select></label></div>
    {error && <ErrorMessage error={error} onRetry={load} />}
    {success && <div className="success-message" role="status">{success}</div>}
    {loading ? <Skeleton /> : data.results.length === 0 ? <p className="empty">No hay productos todavía.</p> : <div className="table-wrap"><table><thead><tr><th>Nombre</th><th>Precio</th><th>Stock</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{data.results.map((product) => <tr key={product.id}><td data-label="Nombre">{product.nombre}</td><td data-label="Precio">{formatCurrency(product.precio)}</td><td data-label="Stock">{product.stock}</td><td data-label="Estado">{product.activo ? "Activo" : "Inactivo"}</td><td data-label="Acciones"><Link className="table-action" to={`/productos/${product.id}/editar`}>Editar</Link> <button className="table-action danger" disabled={deleting === product.id} onClick={() => requestRemove(product)}>{deleting === product.id ? <Loader /> : "Eliminar"}</button></td></tr>)}</tbody></table></div>}
    <Pagination page={page} hasNext={Boolean(data.next)} hasPrevious={Boolean(data.previous)} onChange={setPage} />
    <ConfirmDialog
      open={Boolean(deleteDialog)}
      title={deleteDialog?.mode === "deactivate" ? "Producto con ventas asociadas" : "Eliminar producto"}
      message={deleteDialog?.message || `¿Eliminar ${deleteDialog?.product.nombre}? Esta acción no se puede deshacer.`}
      confirmLabel={deleteDialog?.mode === "deactivate" ? "Desactivar producto" : "Eliminar"}
      pending={Boolean(deleteDialog && deleting === deleteDialog.product.id)}
      onCancel={() => { if (!deleting) setDeleteDialog(null); }}
      onConfirm={confirmDialogAction}
    />
  </section>;
}
