import { Link } from "react-router-dom";
import "./Registro.css";

export default function Registro() {
  return (
    <div className="registro-container">
      <div className="registro-card">
        <h1>Crear cuenta</h1>

        <form className="registro-form">
          <input
            type="text"
            placeholder="Nombre completo"
          />

          <input
            type="email"
            placeholder="Correo electrónico"
          />

          <input
            type="tel"
            placeholder="Teléfono"
          />

          <input
            type="password"
            placeholder="Contraseña"
          />

          <input
            type="password"
            placeholder="Confirmar contraseña"
          />

          <button
            type="submit"
            className="registro-btn"
          >
            Registrarme
          </button>
        </form>

        <div className="registro-link">
          <p>
            ¿Ya tienes cuenta?{" "}
            <Link to="/login">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}