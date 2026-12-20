// Comunicación con la API de pedidos.
// Usa las mismas variables que authApi.js (VITE_API_URL y VITE_USAR_MOCK).

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const USAR_MOCK = import.meta.env.VITE_USAR_MOCK !== "false";

const PEDIDOS_DEMO = [
  { id_venta: 1, nombre_contacto: "María Gómez", fecha_venta: "2026-12-01T09:15:00", total: 8500, codigo_retiro: "A1B2C3D4", estado: "entregado" },
  { id_venta: 2, nombre_contacto: "Juan Pérez", fecha_venta: "2026-12-05T11:40:00", total: 4200, codigo_retiro: "E5F6G7H8", estado: "cancelado" },
  { id_venta: 3, nombre_contacto: "Lucía Fernández", fecha_venta: "2026-12-10T16:05:00", total: 12300, codigo_retiro: "J9K8L7M6", estado: "entregado" },
  { id_venta: 4, nombre_contacto: "Carlos Díaz", fecha_venta: "2026-12-15T10:30:00", total: 6750, codigo_retiro: "N5P4Q3R2", estado: "preparado" },
  { id_venta: 5, nombre_contacto: "Ana Torres", fecha_venta: "2026-12-18T18:20:00", total: 9900, codigo_retiro: "S1T2U3V4", estado: "confirmado" },
  { id_venta: 6, nombre_contacto: "Pedro Ruiz", fecha_venta: "2026-12-20T08:45:00", total: 3100, codigo_retiro: "W5X6Y7Z8", estado: "pendiente" },
];

export async function obtenerPedidos() {
  if (USAR_MOCK) {
    return PEDIDOS_DEMO;
  }

  const respuesta = await fetch(`${API_URL}/api/pedidos`);

  if (!respuesta.ok) {
    throw new Error("No se pudieron cargar los pedidos.");
  }

  return respuesta.json();
}