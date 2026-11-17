import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import ThemeToggle from "../components/ThemeToggle";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  async function submit(event) {
    event.preventDefault(); setLoading(true); setError(null);
    try { await login(form.username, form.password); navigate("/resumen"); }
    catch (err) { setError(err.response?.status === 401 ? "Usuario o contraseña inválidos." : err); }
    finally { setLoading(false); }
  }
  return <main className="auth-page"><ThemeToggle /><form className="card form" onSubmit={submit}>
    <h1>Iniciar sesión</h1>
    <label>Usuario<input required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></label>
    <label>Contraseña<input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
    {error && <ErrorMessage error={error} />}
    <button className="primary" disabled={loading}>{loading ? <Loader /> : "Ingresar"}</button>
  </form></main>;
}
