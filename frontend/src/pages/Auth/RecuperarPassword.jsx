import Campo from "../../components/ui/Campo";
import "./RecuperarPassword.css";

export default function RecuperarPassword() {
  return (
    <div className="recuperar-container">
      <div className="ui-card recuperar-card">
        <h1>Recuperar contraseña</h1>

        <p className="recuperar-texto">
          Ingresa tu correo electrónico y te enviaremos instrucciones para
          restablecer tu contraseña.
        </p>

        <form className="ui-form">
          <Campo id="recuperar-email" label="Correo electrónico">
            <input
              id="recuperar-email"
              type="email"
              placeholder="correo@ejemplo.com"
            />
          </Campo>

          <button type="submit" className="ui-btn ui-btn--filled ui-btn--full">
            Enviar instrucciones
          </button>
        </form>
      </div>
    </div>
  );
}
