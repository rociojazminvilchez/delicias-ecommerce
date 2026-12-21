import { Link, NavLink } from "react-router-dom";
import "./Navbar.css";
import { useAuth } from "../../context/AuthContext";
import { useCarrito } from "../../context/CarritoContext";

const enlacesNavegacion = [
  { texto: "Inicio", ruta: "/", fin: true },
  { texto: "Catálogo", ruta: "/catalogo" },
  { texto: "Quiénes somos", ruta: "/quienes-somos" },
  { texto: "Cómo comprar", ruta: "/como-comprar" },
];

export default function Navbar() {
  const { cantidadTotal: cantidadCarrito } = useCarrito();
  const { usuario, esAdmin } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar__contenido">
        <Link to="/" className="navbar__logo">
          Delicias
        </Link>

        <nav className="navbar__links" aria-label="Navegación principal">
          {enlacesNavegacion.map((enlace) => (
            <NavLink key={enlace.ruta} to={enlace.ruta} end={enlace.fin}>
              {enlace.texto}
            </NavLink>
          ))}
        </nav>

        <div className="navbar__acciones">
          {esAdmin && (
            <Link to="/admin" className="navbar__admin-link">
              Panel Admin
            </Link>
          )}
          <Link
            to={usuario ? "/perfil" : "/login"}
            className="navbar__icono navbar__icono--rosa"
            aria-label={usuario ? "Mi perfil" : "Iniciar sesión"}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 4-7 8-7s8 3 8 7" />
            </svg>
          </Link>
          <Link
            to="/carrito"
            className="navbar__icono navbar__icono--durazno"
            aria-label="Carrito"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 9h14l-1.5 9a2 2 0 0 1-2 1.7H8.5a2 2 0 0 1-2-1.7L5 9z" />
              <path d="M9 9l3-5 3 5" />
            </svg>
            {cantidadCarrito > 0 && (
              <span className="navbar__badge">{cantidadCarrito}</span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}