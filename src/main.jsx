import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import AppLayout from "./components/AppLayout";
import ErrorBoundary from "./components/ErrorBoundary";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Resumen from "./pages/Resumen";
import Productos from "./pages/Productos";
import ProductoForm from "./pages/ProductoForm";
import Ventas from "./pages/Ventas";
import VentaForm from "./pages/VentaForm";
import "./styles/main.css";

function App() {
  return <AuthProvider><Routes>
    <Route path="/login" element={<Login />} />
    <Route element={<ProtectedRoute />}>
      <Route element={<AppLayout />}>
        <Route path="/resumen" element={<Resumen />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/productos/nuevo" element={<ProductoForm />} />
        <Route path="/productos/:id/editar" element={<ProductoForm />} />
        <Route path="/ventas" element={<Ventas />} />
        <Route path="/ventas/nueva" element={<VentaForm />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/productos" replace />} />
  </Routes></AuthProvider>;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <BrowserRouter><App /></BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
