import { useLocation, useNavigate } from "react-router-dom";
import "./Confirmacion.css";
import { formatearFecha } from "../../utils/formato";

export default function Confirmacion() {
  const navigate = useNavigate();
  const location = useLocation();

  const pedido = location.state?.pedido;

  if (!pedido) {
    return (
      <div className="confirmacion-container">
        <div className="confirmacion-card">
          <h1>No hay pedido para mostrar</h1>

          <button
            className="confirmacion-btn"
            onClick={() => navigate("/")}
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="confirmacion-container">
      <div className="confirmacion-card">
        <h1>¡Pedido confirmado!</h1>

        <h3>Pedido #{pedido.numero}</h3>

        <p>
          <strong>Retira:</strong> {pedido.nombre}
        </p>

        <p>
          <strong>Email:</strong> {pedido.email}
        </p>

        <p>
          <strong>Fecha:</strong> {formatearFecha(pedido.fecha)}        </p>

        <p>
          <strong>Horario:</strong> {pedido.horario}
        </p>

        <h2>
          Total: $
          {pedido.total.toLocaleString("es-AR")}
        </h2>

        <button
          className="confirmacion-btn"
          onClick={() => navigate("/")}
        >
          Volver al inicio
        </button>
      </div>
    </div>
  );
}