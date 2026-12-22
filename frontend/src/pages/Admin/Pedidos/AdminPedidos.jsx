import { useEffect, useState } from "react";
import { obtenerPedidos } from "../../../services/pedidosApi";
import Campo from "../../../components/ui/Campo";
import InputFecha from "../../../components/ui/InputFecha";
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

      <div className="ui-card pedidos-filtros">
        <Campo id="pedidos-estado" label="Estado">
          <select
            id="pedidos-estado"
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
          >
            {ESTADOS.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.texto}
              </option>
            ))}
          </select>
        </Campo>

        <Campo id="pedidos-desde" label="Desde">
          <InputFecha
            id="pedidos-desde"
            value={desde}
            onChange={setDesde}
          />
        </Campo>

        <Campo id="pedidos-hasta" label="Hasta">
          <InputFecha
            id="pedidos-hasta"
            value={hasta}
            onChange={setHasta}
          />
        </Campo>

        <button
          type="button"
          className="ui-btn ui-btn--outlined pedidos-filtros__limpiar"
          onClick={limpiarFiltros}
        >
          Limpiar filtros
        </button>
      </div>

      {cargando && <p>Cargando pedidos...</p>}
      {error && (
        <p className="ui-alerta-error" role="alert">
          {error}
        </p>
      )}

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