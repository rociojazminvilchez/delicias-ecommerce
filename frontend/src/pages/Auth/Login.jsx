import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const usuarioDemo = {
    email: "admin@delicias.com",
    password: "admin123",
  };

  function iniciarSesion(e) {
    e.preventDefault();

    if (!email || !password) {
      setError("Complete todos los campos.");
      return;
    }
    // TODO: Reemplazar esta validación temporal por autenticación contra PostgreSQL
    //    if (
    //    email === usuarioDemo.email &&
    //  password === usuarioDemo.password
    // ) 
    if (
      email === usuarioDemo.email &&
      password === usuarioDemo.password
    ) {
      localStorage.setItem(
        "usuario",
        JSON.stringify({
          nombre: "Administrador",
          email,
          rol: "admin",
        })
      );

      navigate("/perfil");
    } else {
      setError("Correo o contraseña incorrectos.");
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Iniciar sesión</h1>

        <form
          className="login-form"
          onSubmit={iniciarSesion}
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