import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Campo from "../../components/ui/Campo";
import { ariaDeError, enfocarPrimerError, esEmailValido } from "../../utils/validaciones";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { iniciarSesion } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState("");
  const [enviando, setEnviando] = useState(false);

  function validar() {
    const nuevos = {};
    if (!email.trim()) nuevos.email = "Ingresá tu correo electrónico.";
    else if (!esEmailValido(email)) nuevos.email = "El correo no tiene un formato válido (ej: nombre@mail.com).";
    if (!password) nuevos.password = "Ingresá tu contraseña.";
    return nuevos;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorServidor("");

    const nuevos = validar();
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) {
      enfocarPrimerError(e.currentTarget);
      return;
    }

    setEnviando(true);
    try {
      const usuario = await iniciarSesion({ email, password });

      if (usuario.rol === "admin") {
        const destino = location.state?.from?.pathname || "/admin";
        navigate(destino, { replace: true });
      } else {
        navigate("/perfil");
      }
    } catch (err) {
      setErrorServidor(err.message || "Correo o contraseña incorrectos.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="login-container">
      <div className="ui-card login-card">
        <h1>Iniciar sesión</h1>

        <form className="ui-form" onSubmit={handleSubmit} noValidate>
          <Campo id="login-email" label="Correo electrónico" error={errores.email}>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrores((a) => ({ ...a, email: undefined }));
              }}
              {...ariaDeError("login-email", errores.email)}
            />
          </Campo>

          <Campo id="login-password" label="Contraseña" error={errores.password}>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Ingresá tu contraseña"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrores((a) => ({ ...a, password: undefined }));
              }}
              {...ariaDeError("login-password", errores.password)}
            />
          </Campo>

          {errorServidor && (
            <p className="ui-alerta-error" role="alert">
              {errorServidor}
            </p>
          )}

          <button type="submit" className="ui-btn ui-btn--filled ui-btn--full" disabled={enviando}>
            {enviando ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        <div className="login-links">
          <p>
            <Link to="/recuperar-password">¿Olvidaste tu contraseña?</Link>
          </p>
          <p>
            ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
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