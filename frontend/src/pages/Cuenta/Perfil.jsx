import { useAuth } from "../../context/AuthContext";
import "./Perfil.css";

export default function Perfil() {
  const { usuario } = useAuth();

  return (
    <div className="perfil-container">
      <div className="perfil-card">
        <h1>Mi perfil</h1>

        <form className="perfil-form">
          <input
            type="text"
            defaultValue={usuario?.nombre || ""}
          />

          <input
            type="email"
            defaultValue={usuario?.email || ""}
          />

          <input
            type="text"
            defaultValue={usuario?.rol || ""}
            disabled
          />

          <button
            type="submit"
            className="perfil-btn"
          >
            Guardar cambios
          </button>
        </form>
      </div>
    </div>
  );
}