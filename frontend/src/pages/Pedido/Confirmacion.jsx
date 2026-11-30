import { useNavigate } from "react-router-dom";
import { useCarrito } from "../../context/CarritoContext";
import "./Confirmacion.css";

export default function Confirmacion() {
  const navigate = useNavigate();

  const { carrito, total, vaciar } = useCarrito();

  const numeroPedido = Math.floor(
    1000 + Math.random() * 9000
  );

  const volverInicio = () => {
    vaciar();
    navigate("/");
  };

  return (
    <div className="confirmacion-container">
      <div className="confirmacion-card">
        <h1>🎉 ¡Pedido confirmado!</h1>

        <p>
          Hemos recibido tu pedido correctamente.
        </p>

        <p>
          Te enviaremos la confirmación al correo ingresado.
        </p>

        <h3>Pedido #{numeroPedido}</h3>

        <hr />

        <h2>Resumen</h2>

        {carrito.map((item) => (
          <div key={item.clave}>
            <strong>{item.nombre}</strong>

            <p>
              {item.cantidad} x ${item.precio}
            </p>
          </div>
        ))}

        <h2>
          Total: ${total.toLocaleString("es-AR")}
        </h2>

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