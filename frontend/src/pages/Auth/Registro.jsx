import { Link } from "react-router-dom";
import Campo from "../../components/ui/Campo";
import "./Registro.css";

export default function Registro() {
  return (
    <div className="registro-container">
      <div className="ui-card registro-card">
        <h1>Crear cuenta</h1>

        <form className="ui-form">
          <Campo id="registro-nombre" label="Nombre completo">
            <input
              id="registro-nombre"
              type="text"
              placeholder="Ej. María Fernández"
            />
          </Campo>

          <Campo id="registro-email" label="Correo electrónico">
            <input
              id="registro-email"
              type="email"
              placeholder="correo@ejemplo.com"
            />
          </Campo>

          <Campo id="registro-telefono" label="Teléfono">
            <input
              id="registro-telefono"
              type="tel"
              placeholder="Ej. 266 400-0000"
            />
          </Campo>

          <Campo id="registro-password" label="Contraseña">
            <input
              id="registro-password"
              type="password"
              placeholder="Creá una contraseña"
            />
          </Campo>

          <Campo id="registro-confirmar" label="Confirmar contraseña">
            <input
              id="registro-confirmar"
              type="password"
              placeholder="Repetí tu contraseña"
            />
          </Campo>

          <button type="submit" className="ui-btn ui-btn--filled ui-btn--full">
            Registrarme
          </button>
        </form>

        <div className="registro-link">
          <p>
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
