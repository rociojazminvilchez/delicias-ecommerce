import { useNavigate } from "react-router-dom";
import { useCarrito } from "../../context/CarritoContext";
import "./Retiro.css";
import { useState } from "react";
export default function Retiro() {
  const { carrito, total, anticipacionMaxima } = useCarrito();
  const navigate = useNavigate();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [fecha, setFecha] = useState("");
  const [horario, setHorario] = useState("");

  return (
    <div className="retiro-container">
      <h1>Retiro del pedido</h1>

      <section className="retiro-card">
        <h2>Resumen del pedido</h2>
        {carrito.length === 0 ? (
          <p>No hay productos en el carrito.</p>
        ) : (
          carrito.map((item) => (
            <div key={item.clave}>
              <h3>{item.nombre}</h3>
              <p>Variante: {item.variante}</p>
              <p>Cantidad: {item.cantidad}</p>
              <p>Mensaje: {item.nota}</p>
            </div>
          ))
        )}

        <h3>Total: ${total}</h3>

        <h2>Datos de retiro</h2>

        <label>Nombre de quien retira</label>
        <input
          type="text"
          placeholder="Nombre completo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />


        <br /><br />

        <label>Correo electrónico</label>
        <input
          type="email"
          placeholder="correo@ejemplo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <br /><br />

        <label>Fecha de retiro</label>
        <input
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
        />

        <br /><br />

        <label>Franja horaria</label>

        <select
          value={horario}
          onChange={(e) => setHorario(e.target.value)}
        >
          <option value="">Selecciona un horario</option>
          <option>09:00 - 10:00</option>
          <option>10:00 - 11:00</option>
          <option>11:00 - 12:00</option>
          <option>16:00 - 17:00</option>
          <option>17:00 - 18:00</option>
        </select>

        <p>
          Anticipación requerida: {anticipacionMaxima} horas
        </p>
      </section>


      <button
        className="retiro-btn"
        onClick={() =>
          navigate("/checkout", {
            state: {
              nombre,
              email,
              fecha,
              horario,
            },
          })
        }
      >
        Continuar con el pago
      </button>
    </div>
  );
}