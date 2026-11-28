import { useNavigate } from "react-router-dom";
import "./Checkout.css";

export default function Checkout() {
  const navigate = useNavigate();
  const carrito = [
    {
      id: 1,
      nombre: "Torta de chocolate",
      precio: 24000,
      cantidad: 1,
      variante: "12 porciones",
    },
  ];

  const total = carrito.reduce(
    (acum, item) => acum + item.precio * item.cantidad,
    0
  );

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>

      <section className="checkout-card">
        <h2>Resumen del pedido</h2>

        {carrito.map((item) => (
          <div key={item.id}>
            <h3>{item.nombre}</h3>
            <p>Variante: {item.variante}</p>
            <p>Cantidad: {item.cantidad}</p>
            <p>Precio: ${item.precio}</p>
          </div>
        ))}

        <h3>Total: ${total}</h3>
      </section>

      <section className="checkout-card">
        <h2>Datos de retiro</h2>

        <p>
          <strong>Fecha:</strong> 10/12/2026
        </p>

        <p>
          <strong>Horario:</strong> 10:00 - 11:00
        </p>

        <p>
          <strong>Retira:</strong> Ana Pérez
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
        onClick={() => navigate("/confirmacion")}
      >
        Confirmar pedido
      </button>
    </div>
  );
}