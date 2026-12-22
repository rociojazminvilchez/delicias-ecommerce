import { useState } from "react";
import { Link } from "react-router-dom";
import Campo from "../../components/ui/Campo";
import {
  ariaDeError,
  enfocarPrimerError,
  esEmailValido,
  esTelefonoValido,
} from "../../utils/validaciones";
import "./Registro.css";

const VACIO = { nombre: "", email: "", telefono: "", password: "", confirmar: "" };
const LARGO_MINIMO_PASSWORD = 8;

function validar(v) {
  const e = {};

  if (!v.nombre.trim()) e.nombre = "Ingresá tu nombre completo.";
  else if (v.nombre.trim().length < 3) e.nombre = "El nombre necesita al menos 3 caracteres.";

  if (!v.email.trim()) e.email = "Ingresá tu correo electrónico.";
  else if (!esEmailValido(v.email)) e.email = "El correo no tiene un formato válido (ej: nombre@mail.com).";

  if (!v.telefono.trim()) e.telefono = "Ingresá tu teléfono.";
  else if (!esTelefonoValido(v.telefono)) e.telefono = "El teléfono tiene que tener entre 8 y 15 números.";

  if (!v.password) e.password = "Creá una contraseña.";
  else if (v.password.length < LARGO_MINIMO_PASSWORD)
    e.password = `La contraseña necesita al menos ${LARGO_MINIMO_PASSWORD} caracteres.`;
  else if (!/[A-Za-z]/.test(v.password) || !/\d/.test(v.password))
    e.password = "La contraseña tiene que tener letras y números.";

  if (!v.confirmar) e.confirmar = "Repetí la contraseña.";
  else if (v.confirmar !== v.password) e.confirmar = "Las contraseñas no coinciden.";

  return e;
}

export default function Registro() {
  const [valores, setValores] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [exito, setExito] = useState("");

  function cambiar(campo, valor) {
    setValores((a) => ({ ...a, [campo]: valor }));
    setErrores((a) => ({ ...a, [campo]: undefined }));
    setExito("");
  }

  function enviar(e) {
    e.preventDefault();
    const nuevos = validar(valores);
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) {
      enfocarPrimerError(e.currentTarget);
      return;
    }
    // TODO: llamar a la API de registro cuando exista en authApi.js
    setExito("¡Listo! Tu cuenta se creó correctamente.");
    setValores(VACIO);
  }

  // Arma un <Campo> con su input ya conectado al estado y a los errores
  function campo(nombre, label, tipo, placeholder, autoComplete) {
    const id = `registro-${nombre}`;
    return (
      <Campo id={id} label={label} error={errores[nombre]}>
        <input
          id={id}
          type={tipo}
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={valores[nombre]}
          onChange={(e) => cambiar(nombre, e.target.value)}
          {...ariaDeError(id, errores[nombre])}
        />
      </Campo>
    );
  }

  return (
    <div className="registro-container">
      <div className="ui-card registro-card">
        <h1>Crear cuenta</h1>

        <form className="ui-form" onSubmit={enviar} noValidate>
          {campo("nombre", "Nombre completo", "text", "Ej. María Fernández", "name")}
          {campo("email", "Correo electrónico", "email", "correo@ejemplo.com", "email")}
          {campo("telefono", "Teléfono", "tel", "Ej. 266 400-0000", "tel")}
          {campo("password", "Contraseña", "password", "Mínimo 8 caracteres, con letras y números", "new-password")}
          {campo("confirmar", "Confirmar contraseña", "password", "Repetí tu contraseña", "new-password")}

          {exito && (
            <p className="ui-alerta-exito" role="status">
              {exito}
            </p>
          )}

          <button type="submit" className="ui-btn ui-btn--filled ui-btn--full">
            Registrarme
          </button>
        </form>

        <div className="registro-link">
          <p>
            ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
          </p>
        </div>
      </div>
    </div>
  );
}