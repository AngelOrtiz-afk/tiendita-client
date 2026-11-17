import React from "react";

export function readableError(error) {
  if (!error.response) return "No se pudo conectar con la API. Revisa la red o CORS.";
  if (error.response.status === 401) return "Sesión inválida o expirada. Inicia sesión nuevamente.";
  if (error.response.status === 403) return "No tienes permiso para realizar esta acción.";
  if (error.response.status === 404) return "El recurso solicitado no existe.";
  if (error.response.status >= 500) return "La API tuvo un problema. Intenta nuevamente.";
  const data = error.response.data;
  if (data?.detail) return data.detail;
  if (data?.errors) return typeof data.errors === "string" ? data.errors : JSON.stringify(data.errors);
  return Object.entries(data || {}).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : value}`).join(" | ") || "Revisa los datos ingresados.";
}

export default function ErrorMessage({ error, onRetry }) {
  return <div className="error-message" role="alert">
    <span>{typeof error === "string" ? error : readableError(error)}</span>
    {onRetry && <button type="button" className="link-button" onClick={onRetry}>Reintentar</button>}
  </div>;
}
