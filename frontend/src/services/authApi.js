// Comunicación con la API de autenticación.
//
// Variables (en frontend/.env):
//   VITE_API_URL    dirección del backend (por defecto, http://localhost:3000)
//   VITE_USAR_MOCK  "false" para usar el backend real. Mientras el backend no exista,
//                   valida contra el usuario administrador de prueba (igual que panaderia.sql).

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const USAR_MOCK = import.meta.env.VITE_USAR_MOCK !== "false";

const USUARIO_ADMIN_DEMO = {
  email: "admin@delicias.com",
  password: "admin123",
  nombre: "Administrador",
  rol: "admin",
};

export async function autenticarUsuario({ email, password }) {
  const emailNormalizado = email.trim().toLowerCase();

  if (USAR_MOCK) {
    if (
      emailNormalizado === USUARIO_ADMIN_DEMO.email &&
      password === USUARIO_ADMIN_DEMO.password
    ) {
      return {
        usuario: {
          nombre: USUARIO_ADMIN_DEMO.nombre,
          email: USUARIO_ADMIN_DEMO.email,
          rol: USUARIO_ADMIN_DEMO.rol,
        },
        token: null,
      };
    }

    throw new Error("Correo o contraseña incorrectos.");
  }

  const respuesta = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: emailNormalizado, password }),
  });

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(datos?.error || "No se pudo iniciar sesión.");
  }

  return {
    usuario: datos.usuario,
    token: datos.token ?? null,
  };
}

export async function autenticarConGoogle(credential) {
  const respuesta = await fetch(`${API_URL}/api/auth/google`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ credential }),
  });

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(
      datos?.mensaje || "No se pudo iniciar sesión con Google."
    );
  }

  return {
    usuario: datos.usuario,
    token: datos.token,
  };
}
