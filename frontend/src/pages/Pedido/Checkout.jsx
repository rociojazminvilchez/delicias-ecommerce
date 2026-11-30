import { useNavigate, useLocation } from "react-router-dom";
import { useCarrito } from "../../context/CarritoContext";
import "./Checkout.css";

export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();

  const { carrito, total } = useCarrito();

  const {
    nombre,
    email,
    fecha,
    horario,
  } = location.state || {};

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>

      <section className="checkout-card">
        <h2>Resumen del pedido</h2>

        {carrito.length === 0 ? (
          <p>No hay productos en el carrito.</p>
        ) : (
          carrito.map((item) => (
            <div key={item.clave}>
              <h3>{item.nombre}</h3>

              <p>Variante: {item.variante}</p>

              <p>Cantidad: {item.cantidad}</p>

              <p>Precio: ${item.precio}</p>

              {item.nota && (
                <p>Mensaje: {item.nota}</p>
              )}
            </div>
          ))
        )}

        <h3>Total: ${total.toLocaleString("es-AR")}</h3>
      </section>

      <section className="checkout-card">
        <h2>Datos de retiro</h2>

        <p>
          <strong>Fecha:</strong>{" "}
          {fecha || "No seleccionada"}
        </p>

        <p>
          <strong>Horario:</strong>{" "}
          {horario || "No seleccionado"}
        </p>

        <p>
          <strong>Retira:</strong>{" "}
          {nombre || "No informado"}
        </p>

        <p>
          <strong>Email:</strong>{" "}
          {email || "No informado"}
        </p>
      </section>

      <section className="checkout-card">
        <h2>Método de pago</h2>

        <label>
          <input
            type="radio"
            name="pago"
            defaultChecked
          />
          Transferencia bancaria
        </label>

        <br />
        <br />

        <label>
          <input
            type="radio"
            name="pago"
          />
          Efectivo al retirar
        </label>
      </section>

      <button
        className="checkout-btn"
        disabled={carrito.length === 0}
        onClick={() => navigate("/confirmacion")}
      >
        Confirmar pedido
      </button>
    </div>
  );
}