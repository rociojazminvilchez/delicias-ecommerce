import { createContext, useContext, useState } from "react";
import { autenticarUsuario, } from "../services/authApi";

const AuthContext = createContext(null);

const CLAVE_USUARIO = "usuario";
const CLAVE_TOKEN = "token";

function leerDesdeStorage(storage) {
  try {
    const usuarioGuardado = storage.getItem(CLAVE_USUARIO);
    if (!usuarioGuardado) return null;

    const usuario = JSON.parse(usuarioGuardado);
    const token = storage.getItem(CLAVE_TOKEN) || null;
    return { usuario, token };
  } catch {
    return null;
  }
}

function leerSesionGuardada() {
  return (
    leerDesdeStorage(localStorage) ||
    leerDesdeStorage(sessionStorage) || { usuario: null, token: null }
  );
}

function limpiarStorages() {
  localStorage.removeItem(CLAVE_USUARIO);
  localStorage.removeItem(CLAVE_TOKEN);
  sessionStorage.removeItem(CLAVE_USUARIO);
  sessionStorage.removeItem(CLAVE_TOKEN);
}

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesionGuardada);

  async function iniciarSesion({ email, password, recordarme = true }) {
    const resultado = await autenticarUsuario({ email, password });
    const storage = recordarme ? localStorage : sessionStorage;

    limpiarStorages();
    storage.setItem(CLAVE_USUARIO, JSON.stringify(resultado.usuario));
    if (resultado.token) {
      storage.setItem(CLAVE_TOKEN, resultado.token);
    }

    setSesion(resultado);
    return resultado.usuario;
  }

  function cerrarSesion() {
    limpiarStorages();
    setSesion({ usuario: null, token: null });
  }

  const valor = {
    usuario: sesion.usuario,
    token: sesion.token,
    esAdmin: sesion.usuario?.rol === "admin",
    iniciarSesion,
    cerrarSesion,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
