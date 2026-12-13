import React from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listProductosParaVenta } from "../api/productos";
import { createVenta } from "../api/ventas";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";

export default function VentaForm() {
  const navigate = useNavigate(); const [products, setProducts] = useState([]); const [form, setForm] = useState({ cliente: "", observacion: "", detalles: [{ producto: "", cantidad: 1 }] }); const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [error, setError] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    listProductosParaVenta({ signal: controller.signal })
      .then(setProducts)
      .catch((err) => { if (!controller.signal.aborted) setError(err); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  function changeDetail(index, key, value) { const detalles = [...form.detalles]; detalles[index] = { ...detalles[index], [key]: value }; setForm({ ...form, detalles }); }
  async function submit(e) { e.preventDefault(); setSaving(true); setError(null); try { await createVenta({ cliente: form.cliente, observacion: form.observacion, detalles: form.detalles.map((d) => ({ producto: Number(d.producto), cantidad: Number(d.cantidad) })) }); navigate("/ventas"); } catch (err) { setError(err); } finally { setSaving(false); } }
  return <section className="page"><h1>Nueva venta</h1>{loading ? <Loader /> : <form className="card form" onSubmit={submit}><label>Cliente<input value={form.cliente} onChange={(e) => setForm({ ...form, cliente: e.target.value })} /></label><label>Observación<textarea value={form.observacion} onChange={(e) => setForm({ ...form, observacion: e.target.value })} /></label><h2>Detalles</h2>{form.detalles.map((detail, index) => <div className="detail-editor" key={index}><label>Producto<select required value={detail.producto} onChange={(e) => changeDetail(index, "producto", e.target.value)}><option value="">Selecciona</option>{products.map((product) => <option key={product.id} value={product.id}>{product.nombre} (stock: {product.stock})</option>)}</select></label><label>Cantidad<input required min="1" type="number" value={detail.cantidad} onChange={(e) => changeDetail(index, "cantidad", e.target.value)} /></label>{form.detalles.length > 1 && <button type="button" className="link-button danger" onClick={() => setForm({ ...form, detalles: form.detalles.filter((_, i) => i !== index) })}>Quitar</button>}</div>)}<button type="button" onClick={() => setForm({ ...form, detalles: [...form.detalles, { producto: "", cantidad: 1 }] })}>Agregar línea</button>{error && <ErrorMessage error={error} />}<button className="primary" disabled={saving}>{saving ? <Loader /> : "Crear venta"}</button></form>}</section>;
}
