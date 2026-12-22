import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCarrito } from "../../context/CarritoContext";
import Campo from "../../components/ui/Campo";
import InputFecha from "../../components/ui/InputFecha";
import { ariaDeError, enfocarPrimerError, esEmailValido } from "../../utils/validaciones";
import "./Retiro.css";

const FRANJAS = ["09:00 - 10:00", "10:00 - 11:00", "11:00 - 12:00", "16:00 - 17:00", "17:00 - 18:00"];
const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]+$/;

// Arma la fecha y hora de retiro con el día elegido y el inicio de la franja
function fechaHoraDeRetiro(fecha, horario) {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  const [hora, minutos] = horario.split(" - ")[0].split(":").map(Number);
  return new Date(anio, mes - 1, dia, hora, minutos);
}


function validar(v, anticipacionHoras) {
  const e = {};
  const nombre = v.nombre.trim();

  if (!nombre) e.nombre = "Ingresá el nombre de quien retira.";
  else if (nombre.length < 3) e.nombre = "El nombre necesita al menos 3 letras.";
  else if (!REGEX_NOMBRE.test(nombre)) e.nombre = "El nombre solo puede tener letras.";

  if (!v.email.trim()) e.email = "Ingresá tu correo electrónico.";
  else if (!esEmailValido(v.email)) e.email = "El correo no tiene un formato válido (ej: nombre@mail.com).";

  if (!v.fecha) e.fecha = "Elegí la fecha de retiro.";
  if (!v.horario) e.horario = "Elegí una franja horaria.";

  // Con fecha y horario elegidos, se controla la anticipación
  if (v.fecha && v.horario) {
    const retiro = fechaHoraDeRetiro(v.fecha, v.horario);
    const minimo = new Date(Date.now() + anticipacionHoras * 60 * 60 * 1000);

    if (retiro < minimo) {
      const desde = minimo.toLocaleString("es-AR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
      e.fecha = `Este pedido necesita ${anticipacionHoras} horas de anticipación. Elegí un retiro desde el ${desde} hs.`;
    }
  }

  return e;
}

export default function Retiro() {
  const { carrito, total, anticipacionMaxima } = useCarrito();
  const navigate = useNavigate();

  const [valores, setValores] = useState({ nombre: "", email: "", fecha: "", horario: "" });
  const [errores, setErrores] = useState({});

  function cambiar(campo, valor) {
    setValores((a) => ({ ...a, [campo]: valor }));
    setErrores((a) => {
      const nuevos = { ...a, [campo]: undefined };
      // La anticipación depende de la fecha y del horario: si cambia uno, se limpian los dos
      if (campo === "fecha" || campo === "horario") {
        nuevos.fecha = undefined;
        nuevos.horario = undefined;
      }
      return nuevos;
    });
  }

  function continuarAlPago(e) {
    e.preventDefault();
    if (carrito.length === 0) return;

    const nuevos = validar(valores, anticipacionMaxima);
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) {
      enfocarPrimerError(e.currentTarget);
      return;
    }

    navigate("/checkout", {
      state: {
        nombre: valores.nombre.trim(),
        email: valores.email.trim(),
        fecha: valores.fecha,
        horario: valores.horario,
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

        <form id="form-retiro" className="ui-form" onSubmit={continuarAlPago} noValidate>
          <Campo id="retiro-nombre" label="Nombre de quien retira" error={errores.nombre}>
            <input
              id="retiro-nombre"
              type="text"
              autoComplete="name"
              maxLength={80}
              placeholder="Ej. María Fernández"
              value={valores.nombre}
              onChange={(e) => cambiar("nombre", e.target.value)}
              {...ariaDeError("retiro-nombre", errores.nombre)}
            />
          </Campo>

          <Campo id="retiro-email" label="Correo electrónico" error={errores.email}>
            <input
              id="retiro-email"
              type="email"
              autoComplete="email"
              placeholder="correo@ejemplo.com"
              value={valores.email}
              onChange={(e) => cambiar("email", e.target.value)}
              {...ariaDeError("retiro-email", errores.email)}
            />
          </Campo>

          <div className="ui-form__grid-2">
            <Campo
              id="retiro-fecha"
              label="Fecha de retiro"
              ayuda={`Anticipación requerida: ${anticipacionMaxima} horas`}
              error={errores.fecha}
            >
              <InputFecha
                id="retiro-fecha"
                value={valores.fecha}
                onChange={(valor) => cambiar("fecha", valor)}
                notaPie={`Anticipación requerida: ${anticipacionMaxima} horas.`}
                {...ariaDeError("retiro-fecha", errores.fecha)}
              />
            </Campo>

            <Campo id="retiro-horario" label="Franja horaria" error={errores.horario}>
              <select
                id="retiro-horario"
                value={valores.horario}
                onChange={(e) => cambiar("horario", e.target.value)}
                {...ariaDeError("retiro-horario", errores.horario)}
              >
                <option value="">Elegí un horario</option>
                {FRANJAS.map((franja) => (
                  <option key={franja} value={franja}>
                    {franja}
                  </option>
                ))}
              </select>
            </Campo>
          </div>
        </form>
      </section>

      <div className="retiro-acciones">
        <button
          type="submit"
          form="form-retiro"
          className="ui-btn ui-btn--filled"
          disabled={carrito.length === 0}
        >
          Continuar con el pago
        </button>
      </div>
    </div>
  );
}
