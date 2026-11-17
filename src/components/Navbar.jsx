import React from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { logout } = useAuth();
  return <header className="navbar">
    <Link className="brand" to="/resumen">La Tiendita</Link>
    <nav>
      <NavLink to="/resumen">Resumen</NavLink>
      <NavLink to="/productos">Productos</NavLink>
      <NavLink to="/ventas">Ventas</NavLink>
      <ThemeToggle />
      <button type="button" className="link-button" onClick={logout}>Cerrar sesión</button>
    </nav>
  </header>;
}
