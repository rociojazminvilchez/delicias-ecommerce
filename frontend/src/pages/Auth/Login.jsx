import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Campo from "../../components/ui/Campo";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { iniciarSesion } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Complete todos los campos.");
      return;
    }

    try {
      const usuario = await iniciarSesion({ email, password });

      if (usuario.rol === "admin") {
        const destino = location.state?.from?.pathname || "/admin";
        navigate(destino, { replace: true });
      } else {
        navigate("/perfil");
      }
    } catch (err) {
      setError(err.message || "Correo o contraseña incorrectos.");
    }
  }

  return (
    <div className="login-container">
      <div className="ui-card login-card">
        <h1>Iniciar sesión</h1>

        <form className="ui-form" onSubmit={handleSubmit}>
          <Campo id="login-email" label="Correo electrónico">
            <input
              id="login-email"
              type="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Campo>

          <Campo id="login-password" label="Contraseña">
            <input
              id="login-password"
              type="password"
              placeholder="Ingresá tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Campo>

          {error && (
            <p className="ui-alerta-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="ui-btn ui-btn--filled ui-btn--full">
            Ingresar
          </button>
        </form>

        <div className="login-links">
          <p>
            <Link to="/recuperar-password">¿Olvidaste tu contraseña?</Link>
          </p>

          <p>
            ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
          </p>
        </div>

        <hr className="ui-divider" />

        <div className="login-demo">
          <p>
            <strong>Usuario de prueba:</strong> admin@delicias.com
          </p>
          <p>
            <strong>Contraseña:</strong> admin123
          </p>
        </div>
      </div>
    </div>
  );
}
