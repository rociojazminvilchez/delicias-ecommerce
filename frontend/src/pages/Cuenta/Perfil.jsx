import "./Perfil.css";

export default function Perfil() {
  return (
    <div className="perfil-container">
      <div className="perfil-card">
        <h1>Mi perfil</h1>

        <form className="perfil-form">
          <input
            type="text"
            defaultValue="Camila Guglielmino"
          />

          <input
            type="email"
            defaultValue="camila@email.com"
          />

          <input
            type="tel"
            defaultValue="2664000000"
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