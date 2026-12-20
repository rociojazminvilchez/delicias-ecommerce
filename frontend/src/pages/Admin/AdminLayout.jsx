import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./AdminLayout.css";

function claseLink({ isActive }) {
  return isActive
    ? "admin-layout__link admin-layout__link--activo"
    : "admin-layout__link";
}

export default function AdminLayout() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  function handleCerrarSesion() {
    cerrarSesion();
    navigate("/login", { replace: true });
  }

  return (
    <div className="admin-layout">
      <aside className="admin-layout__sidebar">
        <div className="admin-layout__marca">
          <Link to="/admin/productos" className="admin-layout__logo">
            Delicias
          </Link>
          <span className="admin-layout__badge">ADMIN</span>
        </div>

        <nav
          className="admin-layout__nav"
          aria-label="Navegación del panel administrador"
        >
          <NavLink to="/admin/pedidos" className={claseLink}>
            Pedidos
          </NavLink>
          <NavLink to="/admin/productos" className={claseLink}>
            Productos
          </NavLink>
          <NavLink to="/admin/disponibilidad" className={claseLink}>
            Disponibilidad
          </NavLink>
        </nav>

        <div className="admin-layout__pie">
          {usuario && (
            <div className="admin-layout__usuario">
              <strong className="admin-layout__usuario-nombre">
                {usuario.nombre}
              </strong>
              <span className="admin-layout__usuario-email">
                {usuario.email}
              </span>
            </div>
          )}

          <Link to="/" className="admin-layout__tienda">
            ← Ver tienda
          </Link>

          <button
            type="button"
            className="admin-layout__salir"
            onClick={handleCerrarSesion}
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="admin-layout__contenido">
        <Outlet />
      </main>
    </div>
  );
}
