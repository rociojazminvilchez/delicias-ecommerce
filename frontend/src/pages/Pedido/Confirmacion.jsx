import { useNavigate } from "react-router-dom";
import { useCarrito } from "../../context/CarritoContext";
import "./Confirmacion.css";

export default function Confirmacion() {
  const navigate = useNavigate();
  const { vaciar } = useCarrito();

  function volverInicio() {
    vaciar();
    navigate("/");
  }

  return (
    <div className="confirmacion-container">
      <div className="confirmacion-card">
        <h1>¡Pedido confirmado!</h1>

        <p>
          Hemos recibido tu pedido correctamente.
        </p>

        <p>
          Te enviaremos una confirmación con los datos del retiro.
        </p>

        <h3>Número de pedido: #0001</h3>

        <button
          className="confirmacion-btn"
          onClick={volverInicio}
        >
          Volver al inicio
        </button>
      </div>
    </div>
  );
}