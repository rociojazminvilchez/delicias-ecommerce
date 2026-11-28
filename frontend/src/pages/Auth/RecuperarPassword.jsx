import "./RecuperarPassword.css";

export default function RecuperarPassword() {
  return (
    <div className="recuperar-container">
      <div className="recuperar-card">
        <h1>Recuperar contraseña</h1>

        <p>
          Ingresa tu correo electrónico y te enviaremos
          instrucciones para restablecer tu contraseña.
        </p>

        <form className="recuperar-form">
          <input
            type="email"
            placeholder="Correo electrónico"
          />

          <button
            type="submit"
            className="recuperar-btn"
          >
            Enviar instrucciones
          </button>
        </form>
      </div>
    </div>
  );
}