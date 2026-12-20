import { useEffect, useState } from "react";
import { obtenerPedidos } from "../../../services/pedidosApi";
import "./AdminPedidos.css";

const ESTADOS = [
  { valor: "todos", texto: "Todos" },
  { valor: "pendiente", texto: "Pendientes" },
  { valor: "confirmado", texto: "Confirmados" },
  { valor: "preparado", texto: "Preparados" },
  { valor: "entregado", texto: "Entregados" },
  { valor: "cancelado", texto: "Cancelados" },
];

// "2026-12-15T10:30:00" -> "2026-12-15" (solo el día, sin la hora)
function soloDia(fechaHora) {
  return fechaHora.slice(0, 10);
}

// "2026-12-15T10:30:00" -> "15/12/2026 10:30"
function formatearFecha(fechaHora) {
  const [anio, mes, dia] = soloDia(fechaHora).split("-");
  const hora = fechaHora.slice(11, 16);
  return `${dia}/${mes}/${anio} ${hora}`;
}

function formatearPrecio(numero) {
  return Number(numero).toLocaleString("es-AR", { style: "currency", currency: "ARS" });
}

export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [estado, setEstado] = useState("todos");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  useEffect(() => {
    obtenerPedidos()
      .then(setPedidos)
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  const pedidosFiltrados = pedidos.filter((pedido) => {
    const dia = soloDia(pedido.fecha_venta);
    if (estado !== "todos" && pedido.estado !== estado) return false;
    if (desde && dia < desde) return false;
    if (hasta && dia > hasta) return false;
    return true;
  });

  function limpiarFiltros() {
    setEstado("todos");
    setDesde("");
    setHasta("");
  }

  return (
    <section className="admin-seccion">
      <h1>Pedidos</h1>

      <div className="pedidos-filtros">
        <label>
          Estado
          <select value={estado} onChange={(e) => setEstado(e.target.value)}>
            {ESTADOS.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.texto}
              </option>
            ))}
          </select>
        </label>

        <label>
          Desde
          <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
        </label>

        <label>
          Hasta
          <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
        </label>

        <button type="button" onClick={limpiarFiltros}>
          Limpiar filtros
        </button>
      </div>

      {cargando && <p>Cargando pedidos...</p>}
      {error && <p className="pedidos-error">{error}</p>}

      {!cargando && !error && (
        pedidosFiltrados.length === 0 ? (
          <p>No hay pedidos que coincidan con los filtros.</p>
        ) : (
          <table className="pedidos-tabla">
            <thead>
              <tr>
                <th>N.º</th>
                <th>Cliente</th>
                <th>Fecha de alta</th>
                <th>Código de retiro</th>
                <th>Estado</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {pedidosFiltrados.map((pedido) => (
                <tr key={pedido.id_venta}>
                  <td>{pedido.id_venta}</td>
                  <td>{pedido.nombre_contacto || "—"}</td>
                  <td>{formatearFecha(pedido.fecha_venta)}</td>
                  <td>{pedido.codigo_retiro}</td>
                  <td>
                    <span className={`pedido-estado pedido-estado--${pedido.estado}`}>
                      {pedido.estado}
                    </span>
                  </td>
                  <td>{formatearPrecio(pedido.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      )}
    </section>
  );
}