import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCarrito } from "../../context/CarritoContext";
import Campo from "../../components/ui/Campo";
import InputFecha from "../../components/ui/InputFecha";
import "./Retiro.css";

export default function Retiro() {
  const { carrito, total, anticipacionMaxima } = useCarrito();
  const navigate = useNavigate();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [fecha, setFecha] = useState("");
  const [horario, setHorario] = useState("");

  function continuarAlPago() {
    navigate("/checkout", {
      state: {
        nombre,
        email,
        fecha,
        horario,
      },
    });
  }

  return (
    <div className="retiro-container">
      <h1>Retiro del pedido</h1>

      <section className="ui-card retiro-card">
        <h2>Resumen del pedido</h2>
        {carrito.length === 0 ? (
          <p className="retiro-vacio">No hay productos en el carrito.</p>
        ) : (
          <div className="retiro-resumen">
            {carrito.map((item) => (
              <div key={item.clave} className="retiro-item">
                <h3>{item.nombre}</h3>
                <p>Variante: {item.variante}</p>
                <p>Cantidad: {item.cantidad}</p>
                {item.nota && <p>Mensaje: {item.nota}</p>}
              </div>
            ))}
          </div>
        )}

        <p className="retiro-total">Total: ${total.toLocaleString("es-AR")}</p>
      </section>

      <section className="ui-card retiro-card">
        <h2>Datos de retiro</h2>

        <div className="ui-form">
          <Campo id="retiro-nombre" label="Nombre de quien retira">
            <input
              id="retiro-nombre"
              type="text"
              placeholder="Ej. María Fernández"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </Campo>

          <Campo id="retiro-email" label="Correo electrónico">
            <input
              id="retiro-email"
              type="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Campo>

          <div className="ui-form__grid-2">
            <Campo
              id="retiro-fecha"
              label="Fecha de retiro"
              ayuda={`Anticipación requerida: ${anticipacionMaxima} horas`}
            >
              <InputFecha
                id="retiro-fecha"
                value={fecha}
                onChange={setFecha}
                notaPie={`Anticipación requerida: ${anticipacionMaxima} horas.`}
              />
            </Campo>

            <Campo id="retiro-horario" label="Franja horaria">
              <select
                id="retiro-horario"
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
              >
                <option value="">Selecciona un horario</option>
                <option value="09:00 - 10:00">09:00 - 10:00</option>
                <option value="10:00 - 11:00">10:00 - 11:00</option>
                <option value="11:00 - 12:00">11:00 - 12:00</option>
                <option value="16:00 - 17:00">16:00 - 17:00</option>
                <option value="17:00 - 18:00">17:00 - 18:00</option>
              </select>
            </Campo>
          </div>
        </div>
      </section>

      <div className="retiro-acciones">
        <button
          type="button"
          className="ui-btn ui-btn--filled"
          onClick={continuarAlPago}
        >
          Continuar con el pago
        </button>
      </div>
    </div>
  );
}
