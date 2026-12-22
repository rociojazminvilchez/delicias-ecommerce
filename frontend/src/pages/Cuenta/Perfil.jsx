import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Campo from "../../components/ui/Campo";
import { ariaDeError, enfocarPrimerError, esEmailValido } from "../../utils/validaciones";
import "./Perfil.css";

export default function Perfil() {
  const { usuario } = useAuth();

  const [valores, setValores] = useState({
    nombre: usuario?.nombre || "",
    email: usuario?.email || "",
  });
  const [errores, setErrores] = useState({});
  const [exito, setExito] = useState("");

  function cambiar(campo, valor) {
    setValores((a) => ({ ...a, [campo]: valor }));
    setErrores((a) => ({ ...a, [campo]: undefined }));
    setExito("");
  }

  function enviar(e) {
    e.preventDefault();

    const nuevos = {};
    if (!valores.nombre.trim()) nuevos.nombre = "El nombre no puede quedar vacío.";
    if (!valores.email.trim()) nuevos.email = "Ingresá tu correo electrónico.";
    else if (!esEmailValido(valores.email)) nuevos.email = "El correo no tiene un formato válido (ej: nombre@mail.com).";
    setErrores(nuevos);

    if (Object.keys(nuevos).length > 0) {
      enfocarPrimerError(e.currentTarget);
      return;
    }
    // TODO: guardar en el backend y actualizar el usuario en AuthContext
    setExito("Tus datos se guardaron.");
  }

  return (
    <div className="perfil-container">
      <div className="ui-card perfil-card">
        <h1>Mi perfil</h1>

        <form className="ui-form" onSubmit={enviar} noValidate>
          <Campo id="perfil-nombre" label="Nombre" error={errores.nombre}>
            <input
              id="perfil-nombre"
              type="text"
              autoComplete="name"
              value={valores.nombre}
              onChange={(e) => cambiar("nombre", e.target.value)}
              {...ariaDeError("perfil-nombre", errores.nombre)}
            />
          </Campo>

          <Campo id="perfil-email" label="Correo electrónico" error={errores.email}>
            <input
              id="perfil-email"
              type="email"
              autoComplete="email"
              value={valores.email}
              onChange={(e) => cambiar("email", e.target.value)}
              {...ariaDeError("perfil-email", errores.email)}
            />
          </Campo>

          <Campo id="perfil-rol" label="Rol">
            <input id="perfil-rol" type="text" value={usuario?.rol || ""} disabled />
          </Campo>

          {exito && (
            <p className="ui-alerta-exito" role="status">
              {exito}
            </p>
          )}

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