import React from "react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createProducto, getProducto, updateProducto } from "../api/productos";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";

const initial = { nombre: "", descripcion: "", precio: "", stock: "", activo: true };
export default function ProductoForm() {
  const { id } = useParams(); const editing = Boolean(id); const navigate = useNavigate();
  const [form, setForm] = useState(initial); const [loading, setLoading] = useState(editing); const [saving, setSaving] = useState(false); const [error, setError] = useState(null);
  useEffect(() => { if (editing) getProducto(id).then(({ data }) => setForm(data)).catch(setError).finally(() => setLoading(false)); }, [editing, id]);
  async function submit(e) { e.preventDefault(); setSaving(true); setError(null); try { await (editing ? updateProducto(id, { ...form, precio: Number(form.precio), stock: Number(form.stock) }) : createProducto({ ...form, precio: Number(form.precio), stock: Number(form.stock) })); navigate("/productos"); } catch (err) { setError(err); } finally { setSaving(false); } }
  if (loading) return <section className="page"><Loader /></section>;
  return <section className="page"><h1>{editing ? "Editar producto" : "Nuevo producto"}</h1><form className="card form" onSubmit={submit}>
    <label>Nombre<input required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></label><label>Descripción<textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></label><label>Precio<input required min="0" type="number" value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} /></label><label>Stock<input required min="0" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></label><label className="checkbox"><input type="checkbox" checked={form.activo} onChange={(e) => setForm({ ...form, activo: e.target.checked })} /> Activo</label>
    {error && <ErrorMessage error={error} />}<button className="primary" disabled={saving}>{saving ? <Loader /> : "Guardar"}</button>
  </form></section>;
}
