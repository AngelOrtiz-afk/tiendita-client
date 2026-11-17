export function formatCurrency(value) {
  return `$${Number(value).toLocaleString("es-CL")}`;
}

export function formatDate(value) {
  return new Date(value).toLocaleString("es-CL", {
    dateStyle: "short",
    timeStyle: "short",
  });
}
