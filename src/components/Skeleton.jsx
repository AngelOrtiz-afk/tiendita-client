import React from "react";

export default function Skeleton({ rows = 4 }) {
  return <div className="skeleton-list" aria-label="Cargando contenido">
    {Array.from({ length: rows }, (_, index) => <div className="skeleton-row" key={index} />)}
  </div>;
}
