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

const VACIO = { nombre: "", apellido: "", email: "", telefono: "", password: "", confirmar: "" };
const LARGO_MINIMO_PASSWORD = 8;
const LARGO_MAXIMO_NOMBRE = 80; // igual que VARCHAR(80) en la tabla usuario
const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]+$/;

function validarNombre(texto, que) {
  const limpio = texto.trim();
  if (!limpio) return `Ingresá tu ${que}.`;
  if (limpio.length < 2) return `El ${que} necesita al menos 2 letras.`;
  if (limpio.length > LARGO_MAXIMO_NOMBRE) return `El ${que} puede tener hasta ${LARGO_MAXIMO_NOMBRE} caracteres.`;
  if (!REGEX_NOMBRE.test(limpio)) return `El ${que} solo puede tener letras.`;
  return null;
}

function validar(v) {
  const e = {};
  const errorNombre = validarNombre(v.nombre, "nombre");
  if (errorNombre) e.nombre = errorNombre;

  const errorApellido = validarNombre(v.apellido, "apellido");
  if (errorApellido) e.apellido = errorApellido;
  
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
  function campo(nombre, label, tipo, placeholder, autoComplete, maxLength) {
    const id = `registro-${nombre}`;
    return (
      <Campo id={id} label={label} error={errores[nombre]}>
        <input
          id={id}
          type={tipo}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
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
          <div className="ui-form__grid-2">
            {campo("nombre", "Nombre", "text", "Ej. María", "given-name", LARGO_MAXIMO_NOMBRE)}
            {campo("apellido", "Apellido", "text", "Ej. Fernández", "family-name", LARGO_MAXIMO_NOMBRE)}
          </div>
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