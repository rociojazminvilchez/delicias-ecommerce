import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCarrito } from "../../context/CarritoContext";
import "./Checkout.css";

const METODOS_PAGO = [
  { id: "transferencia", etiqueta: "Transferencia bancaria" },
  { id: "efectivo", etiqueta: "Efectivo al retirar" },
];

export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();

  const { carrito, total, vaciar } = useCarrito();
  const [metodoPago, setMetodoPago] = useState("transferencia");

  const { nombre, email, fecha, horario } = location.state || {};

  function confirmarPedido() {
    const pedido = {
      numero: Date.now(),
      fecha,
      horario,
      nombre,
      email,
      metodoPago,
      total,
      items: carrito,
    };

    const guardados = JSON.parse(localStorage.getItem("pedidos") || "[]");

    localStorage.setItem("pedidos", JSON.stringify([...guardados, pedido]));

    vaciar();

    navigate("/confirmacion", {
      state: { pedido },
    });
  }

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>

      <section className="ui-card checkout-card">
        <h2>Resumen del pedido</h2>

        {carrito.length === 0 ? (
          <p className="checkout-vacio">No hay productos en el carrito.</p>
        ) : (
          <div className="checkout-resumen">
            {carrito.map((item) => (
              <div key={item.clave} className="checkout-item">
                <h3>{item.nombre}</h3>
                <p>Variante: {item.variante}</p>
                <p>Cantidad: {item.cantidad}</p>
                <p>Precio: ${item.precio}</p>
                {item.nota && <p>Mensaje: {item.nota}</p>}
              </div>
            ))}
          </div>
        )}

        <p className="checkout-total">
          Total: ${total.toLocaleString("es-AR")}
        </p>
      </section>

      <section className="ui-card checkout-card">
        <h2>Datos de retiro</h2>

        <div className="checkout-datos">
          <p>
            <strong>Fecha:</strong> {fecha || "No seleccionada"}
          </p>
          <p>
            <strong>Horario:</strong> {horario || "No seleccionado"}
          </p>
          <p>
            <strong>Retira:</strong> {nombre || "No informado"}
          </p>
          <p>
            <strong>Email:</strong> {email || "No informado"}
          </p>
        </div>
      </section>

      <section className="ui-card checkout-card">
        <h2>Método de pago</h2>

        <div
          className="ui-opcion-grupo"
          role="radiogroup"
          aria-label="Método de pago"
        >
          {METODOS_PAGO.map((opcion) => {
            const seleccionado = metodoPago === opcion.id;
            return (
              <label
                key={opcion.id}
                className={`ui-opcion${seleccionado ? " ui-opcion--seleccionada" : ""}`}
              >
                <span className="ui-opcion__contenido">
                  <input
                    type="radio"
                    name="pago"
                    value={opcion.id}
                    checked={seleccionado}
                    onChange={() => setMetodoPago(opcion.id)}
                  />
                  <span>{opcion.etiqueta}</span>
                </span>
                {seleccionado && (
                  <span className="ui-opcion__badge">Seleccionado</span>
                )}
              </label>
            );
          })}
        </div>
      </section>

      <div className="checkout-acciones">
        <button
          type="button"
          className="ui-btn ui-btn--filled"
          disabled={carrito.length === 0}
          onClick={confirmarPedido}
        >
          Confirmar pedido
        </button>
      </div>
    </div>
  );
}
