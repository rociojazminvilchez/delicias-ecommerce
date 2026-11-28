import { Link } from "react-router-dom";
import "./Login.css";

export default function Login() {
  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Iniciar sesión</h1>

        <form className="login-form">
          <input
            type="email"
            placeholder="Correo electrónico"
          />

          <input
            type="password"
            placeholder="Contraseña"
          />

          <button
            type="submit"
            className="login-btn"
          >
            Ingresar
          </button>
        </form>

        <div className="login-links">
          <p>
            <Link to="/recuperar-password">
              ¿Olvidaste tu contraseña?
            </Link>
          </p>

          <p>
            ¿No tienes cuenta?{" "}
            <Link to="/registro">
              Regístrate
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}