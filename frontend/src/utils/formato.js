// Convierte "2026-12-24" en "24/12/2026". Si no recibe una fecha válida, la devuelve igual.
export function formatearFecha(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [anio, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${anio}`;
}