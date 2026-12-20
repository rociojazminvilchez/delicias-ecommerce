import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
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
      <div className="login-card">
        <h1>Iniciar sesión</h1>

        <form
          className="login-form"
          onSubmit={handleSubmit}
        >
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
          />

          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            required
          />

          {error && (
            <p
              style={{
                color: "red",
                margin: "0",
              }}
            >
              {error}
            </p>
          )}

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

        <hr />

        <p>
          <strong>Usuario de prueba:</strong>
          <br />
          admin@delicias.com
        </p>

        <p>
          <strong>Contraseña:</strong>
          <br />
          admin123
        </p>
      </div>
    </div>
  );
}