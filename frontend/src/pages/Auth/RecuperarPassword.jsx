import { useState } from "react";
import Campo from "../../components/ui/Campo";
import { ariaDeError, enfocarPrimerError, esEmailValido } from "../../utils/validaciones";
import "./RecuperarPassword.css";

export default function RecuperarPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");

  function enviar(e) {
    e.preventDefault();
    setExito("");

    let nuevoError = "";
    if (!email.trim()) nuevoError = "Ingresá tu correo electrónico.";
    else if (!esEmailValido(email)) nuevoError = "El correo no tiene un formato válido (ej: nombre@mail.com).";
    setError(nuevoError);

    if (nuevoError) {
      enfocarPrimerError(e.currentTarget);
      return;
    }
    // TODO: llamar a la API cuando exista. Si falla, mostrar el error con className="ui-alerta-error".
    setExito(`Si ${email.trim()} está registrado, te vamos a mandar las instrucciones.`);
  }

  return (
    <div className="recuperar-container">
      <div className="ui-card recuperar-card">
        <h1>Recuperar contraseña</h1>

        <p className="recuperar-texto">
          Ingresá tu correo electrónico y te enviaremos instrucciones para
          restablecer tu contraseña.
        </p>

        <form className="ui-form" onSubmit={enviar} noValidate>
          <Campo id="recuperar-email" label="Correo electrónico" error={error}>
            <input
              id="recuperar-email"
              type="email"
              autoComplete="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
                setExito("");
              }}
              {...ariaDeError("recuperar-email", error)}
            />
          </Campo>

          {exito && (
            <p className="ui-alerta-exito" role="status">
              {exito}
            </p>
          )}

          <button type="submit" className="ui-btn ui-btn--filled ui-btn--full">
            Enviar instrucciones
          </button>
        </form>
      </div>
    </div>
  );
}