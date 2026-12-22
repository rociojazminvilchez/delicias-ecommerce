import { useAuth } from "../../context/AuthContext";
import Campo from "../../components/ui/Campo";
import "./Perfil.css";

export default function Perfil() {
  const { usuario } = useAuth();

  return (
    <div className="perfil-container">
      <div className="ui-card perfil-card">
        <h1>Mi perfil</h1>

        <form className="ui-form">
          <Campo id="perfil-nombre" label="Nombre">
            <input
              id="perfil-nombre"
              type="text"
              defaultValue={usuario?.nombre || ""}
            />
          </Campo>

          <Campo id="perfil-email" label="Correo electrónico">
            <input
              id="perfil-email"
              type="email"
              defaultValue={usuario?.email || ""}
            />
          </Campo>

          <Campo id="perfil-rol" label="Rol">
            <input
              id="perfil-rol"
              type="text"
              defaultValue={usuario?.rol || ""}
              disabled
            />
          </Campo>

          <div className="perfil-acciones">
            <button type="submit" className="ui-btn ui-btn--filled">
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
