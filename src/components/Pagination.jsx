import React from "react";

export default function Pagination({ page, hasNext, hasPrevious, onChange }) {
  return <nav className="pagination" aria-label="Paginación">
    <button disabled={!hasPrevious} onClick={() => onChange(page - 1)}>Anterior</button>
    <span>Página {page}</span>
    <button disabled={!hasNext} onClick={() => onChange(page + 1)}>Siguiente</button>
  </nav>;
}
