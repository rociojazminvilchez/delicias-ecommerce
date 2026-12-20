// Comunicación con la API de productos.
//
// Variables (en frontend/.env):
//   VITE_API_URL    dirección del backend (por defecto, http://localhost:3000)
//   VITE_USAR_MOCK  "false" para usar el backend real. Mientras el backend no exista,
//                   las funciones trabajan con datos de prueba guardados en localStorage.
//
// Contrato acordado con el backend
// --------------------------------
// GET    /api/categorias                           -> [{ id_categoria, nombre, slug }]
// GET    /api/productos                            -> tienda: solo publicados. [{ id_producto, ..., categoria_slug, variantes }]
// GET    /api/productos?incluirBorradores=true     -> admin: publicados y borradores (mismo formato)
// GET    /api/productos/:id                        -> { id_producto, ..., categoria_slug, variantes }. 404 si no está publicado
// GET    /api/productos/:id?incluirBorradores=true -> admin: también devuelve borradores
// POST   /api/productos                            -> multipart/form-data (campos abajo), devuelve el producto creado
// PUT    /api/productos/:id                        -> multipart/form-data (mismos campos), devuelve el producto
// PATCH  /api/productos/:id/estado                 -> JSON { estado: "borrador" | "publicado" }, devuelve el producto
// DELETE /api/productos/:id                        -> 204 o { ok: true }. Marca eliminado = true, no borra la fila
//
// Los GET no devuelven los productos eliminados (en /:id, responden 404).
// categoria_slug es el slug de la tabla categoria ("tortas"): lo usan los filtros del catálogo.
// variantes es [{ id_variante, nombre, precio }], o [] si no tiene.
// En las respuestas, ingredientes, alergenos e inclusivo son arrays (TEXT[] en PostgreSQL).
//
// Campos del multipart:
//   imagen               archivo (jpg, png o webp, máx. 5 MB). En el PUT es opcional: si no viene, se conserva la actual
//   nombre               texto
//   id_categoria         número
//   precio               número >= 0
//   descripcion_corta    texto, máx. 255 caracteres
//   descripcion_larga    texto
//   presentacion         texto, ej: "Unidad"
//   anticipacion_horas   número entero >= 0
//   estado               "borrador" o "publicado"
//   destacado            "true" o "false"
//   ingredientes         JSON: ["harina", "manteca"]
//   alergenos            JSON: ["gluten", "lácteos"]
//   inclusivo            JSON: ["sin-lacteos", "sin-azucar-refinada", "sin-tacc"]
//   variantes            JSON: [{ "id_variante": 3, "nombre": "8 porciones", "precio": 24000 }]
//                        Con id_variante se actualiza esa variante; sin id_variante es nueva;
//                        las que no vienen se quitan. No borrar y recrear todas: las ventas apuntan a su id.
//
// Si algo falla, el backend responde con un código 4xx/5xx y { "error": "mensaje" }.

import productosDeReferencia from "../data/productos.json";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const USAR_MOCK = import.meta.env.VITE_USAR_MOCK !== "false";

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

// El código HTTP viaja en error.status, para poder distinguir un 404 de otros errores
function crearError(mensaje, status) {
  const error = new Error(mensaje);
  error.status = status;
  return error;
}

// Lee la respuesta y, si el servidor devolvió un error, lo lanza con su mensaje
async function leerRespuesta(respuesta) {
  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    const mensaje = datos?.error || `El servidor respondió con un error (${respuesta.status}).`;
    throw crearError(mensaje, respuesta.status);
  }

  return datos;
}

// Las imágenes que sube el backend llegan como "/uploads/...": hay que anteponer la URL del backend.
// Las del frontend ("/productos/...") y las absolutas ("http...") se usan tal cual.
export function urlImagen(imagenUrl) {
  if (!imagenUrl) return null;
  if (imagenUrl.startsWith("http") || imagenUrl.startsWith("/productos/")) return imagenUrl;
  return `${API_URL}${imagenUrl.startsWith("/") ? "" : "/"}${imagenUrl}`;
}

// Pasa un producto de la API (snake_case) al formato que usan las páginas de la tienda.
// PostgreSQL manda los NUMERIC como texto ("2800.00"): acá se convierten a número.
export function normalizarProducto(producto) {
  return {
    id: producto.id_producto,
    nombre: producto.nombre,
    categoria: producto.categoria_slug,
    precio: Number(producto.precio),
    descripcionCorta: producto.descripcion_corta || "",
    descripcionLarga: producto.descripcion_larga || "",
    presentacion: producto.presentacion || "",
    imagen: urlImagen(producto.imagen_url),
    anticipacionHoras: Number(producto.anticipacion_horas),
    ingredientes: producto.ingredientes || [],
    alergenos: producto.alergenos || [],
    inclusivo: producto.inclusivo || [],
    destacado: Boolean(producto.destacado),
    variantes: (producto.variantes || []).map((variante) => ({
      id: variante.id_variante,
      nombre: variante.nombre,
      precio: Number(variante.precio),
    })),
  };
}

// Por seguridad, la tienda vuelve a controlar que el producto se pueda mostrar
function esVisibleEnTienda(producto) {
  return producto.estado === "publicado" && !producto.eliminado;
}

// Pasa un producto de la API a los valores que precarga ProductoForm
export function valoresDesdeProducto(producto) {
  return {
    nombre: producto.nombre,
    idCategoria: String(producto.id_categoria ?? ""),
    precio: String(Number(producto.precio)),
    descripcionCorta: producto.descripcion_corta || "",
    descripcion: producto.descripcion_larga || "",
    presentacion: producto.presentacion || "",
    anticipacionHoras: String(producto.anticipacion_horas),
    ingredientes: (producto.ingredientes || []).join(", "),
    alergenos: producto.alergenos || [],
    inclusivo: producto.inclusivo || [],
    variantes: (producto.variantes || []).map((variante) => ({
      idVariante: variante.id_variante,
      nombre: variante.nombre,
      precio: String(Number(variante.precio)),
    })),
    destacado: Boolean(producto.destacado),
    estado: producto.estado,
    imagenUrl: urlImagen(producto.imagen_url),
  };
}

// Arma el FormData a partir de los valores de ProductoForm.
// Los arrays van como JSON porque FormData solo guarda textos y archivos.
export function armarFormData(valores) {
  const formData = new FormData();

  if (valores.imagen) {
    formData.append("imagen", valores.imagen);
  }

  formData.append("nombre", valores.nombre.trim());
  formData.append("id_categoria", valores.idCategoria);
  formData.append("precio", valores.precio);
  formData.append("descripcion_corta", valores.descripcionCorta.trim());
  formData.append("descripcion_larga", valores.descripcion.trim());
  formData.append("presentacion", valores.presentacion.trim());
  formData.append("anticipacion_horas", valores.anticipacionHoras);
  formData.append("estado", valores.estado);
  formData.append("destacado", String(valores.destacado));

  const ingredientes = valores.ingredientes
    .split(",")
    .map((ingrediente) => ingrediente.trim())
    .filter(Boolean);

  const variantes = valores.variantes.map((variante) => ({
    // Solo las variantes que ya existían tienen id
    ...(variante.idVariante ? { id_variante: variante.idVariante } : {}),
    nombre: variante.nombre.trim(),
    precio: Number(variante.precio),
  }));

  formData.append("ingredientes", JSON.stringify(ingredientes));
  formData.append("alergenos", JSON.stringify(valores.alergenos));
  formData.append("inclusivo", JSON.stringify(valores.inclusivo));
  formData.append("variantes", JSON.stringify(variantes));

  return formData;
}

// ---------------------------------------------------------------------------
// Funciones que usan las páginas
// ---------------------------------------------------------------------------

export async function listarCategorias() {
  if (USAR_MOCK) return mock.listarCategorias();

  const respuesta = await fetch(`${API_URL}/api/categorias`);
  return leerRespuesta(respuesta);
}

// Tienda: productos publicados, ya normalizados
export async function listarProductosPublicados() {
  const productos = USAR_MOCK
    ? await mock.listarProductos()
    : await leerRespuesta(await fetch(`${API_URL}/api/productos`));

  return productos.filter(esVisibleEnTienda).map(normalizarProducto);
}

// Tienda: un producto normalizado, o null si no existe, está en borrador o fue eliminado
export async function obtenerProductoPublicado(id) {
  try {
    const producto = USAR_MOCK
      ? await mock.obtenerProducto(id)
      : await leerRespuesta(await fetch(`${API_URL}/api/productos/${encodeURIComponent(id)}`));

    return esVisibleEnTienda(producto) ? normalizarProducto(producto) : null;
  } catch (error) {
    // 400: el id de la URL no es un número
    if (error.status === 404 || error.status === 400) return null;
    throw error;
  }
}

export async function listarProductosAdmin() {
  if (USAR_MOCK) return mock.listarProductos();

  const respuesta = await fetch(`${API_URL}/api/productos?incluirBorradores=true`);
  return leerRespuesta(respuesta);
}

// Admin: el producto tal como lo manda la API, aunque esté en borrador
export async function obtenerProductoPorId(id) {
  if (USAR_MOCK) return mock.obtenerProducto(id);

  const respuesta = await fetch(
    `${API_URL}/api/productos/${encodeURIComponent(id)}?incluirBorradores=true`
  );
  return leerRespuesta(respuesta);
}

export async function crearProducto(formData) {
  if (USAR_MOCK) return mock.crearProducto(formData);

  // Sin Content-Type a mano: con FormData, el navegador lo agrega con el boundary correcto
  const respuesta = await fetch(`${API_URL}/api/productos`, {
    method: "POST",
    body: formData,
  });
  return leerRespuesta(respuesta);
}

export async function actualizarProducto(id, formData) {
  if (USAR_MOCK) return mock.actualizarProducto(id, formData);

  const respuesta = await fetch(`${API_URL}/api/productos/${id}`, {
    method: "PUT",
    body: formData,
  });
  return leerRespuesta(respuesta);
}

export async function cambiarEstadoProducto(id, estado) {
  if (USAR_MOCK) return mock.cambiarEstado(id, estado);

  const respuesta = await fetch(`${API_URL}/api/productos/${id}/estado`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ estado }),
  });
  return leerRespuesta(respuesta);
}

export async function eliminarProducto(id) {
  if (USAR_MOCK) return mock.eliminarProducto(id);

  const respuesta = await fetch(`${API_URL}/api/productos/${id}`, { method: "DELETE" });
  // 204 No Content no trae cuerpo
  if (respuesta.status === 204) return null;
  return leerRespuesta(respuesta);
}

// ---------------------------------------------------------------------------
// Datos de prueba (solo mientras VITE_USAR_MOCK no sea "false")
// Usan los mismos nombres de campo que PostgreSQL. Se guardan en localStorage
// para que los cambios sigan después de recargar la página.
// Para volver a los datos iniciales: localStorage.removeItem("delicias-mock-productos-v3")
// ---------------------------------------------------------------------------

// Cambiar el número si cambia el formato, para no leer datos guardados con el anterior
const CLAVE_MOCK = "delicias-mock-productos-v3";

const CATEGORIAS_MOCK = [
  { id_categoria: 1, nombre: "Pastelería", slug: "pasteleria" },
  { id_categoria: 2, nombre: "Tortas", slug: "tortas" },
  { id_categoria: 3, nombre: "Viennoiserie", slug: "viennoiserie" },
  { id_categoria: 4, nombre: "Masa madre", slug: "masa-madre" },
];

function productosIniciales() {
  return productosDeReferencia.map((producto, indice) => ({
    id_producto: producto.id,
    id_categoria: CATEGORIAS_MOCK.find((c) => c.slug === producto.categoria)?.id_categoria ?? null,
    nombre: producto.nombre,
    descripcion_corta: producto.descripcion,
    descripcion_larga: null,
    precio: producto.precio,
    presentacion: null,
    imagen_url: producto.imagen,
    estado: "publicado",
    fecha_alta: new Date(2026, 10, 1 + indice * 3, 10, 0).toISOString(),
    anticipacion_horas: producto.anticipacionHoras,
    ingredientes: producto.ingredientes,
    alergenos: producto.alergenos,
    inclusivo: producto.inclusivo,
    eliminado: false,
    destacado: Boolean(producto.destacado),
    variantes: producto.variantes.map((variante, i) => ({
      id_variante: producto.id * 100 + i,
      nombre: variante.nombre,
      precio: variante.precio,
    })),
  }));
}

function leerMock() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_MOCK));
    if (Array.isArray(guardado)) return guardado;
  } catch {
    // Si lo guardado está roto, se vuelve a los datos iniciales
  }
  const iniciales = productosIniciales();
  guardarMock(iniciales);
  return iniciales;
}

function guardarMock(productos) {
  localStorage.setItem(CLAVE_MOCK, JSON.stringify(productos));
}

// Simula la demora de la red
function esperar(ms = 400) {
  return new Promise((resolver) => setTimeout(resolver, ms));
}

function buscarOFallar(productos, id) {
  const producto = productos.find((p) => p.id_producto === Number(id) && !p.eliminado);
  if (!producto) throw crearError("El producto no existe.", 404);
  return producto;
}

// Como el JOIN con categoria que hace el backend
function conCategoria(producto) {
  const categoria = CATEGORIAS_MOCK.find((c) => c.id_categoria === producto.id_categoria);
  return { ...producto, categoria_slug: categoria?.slug ?? null };
}

// Convierte el FormData en las columnas de la tabla producto
function camposDesdeFormData(formData) {
  const variantes = JSON.parse(formData.get("variantes") || "[]");

  return {
    id_categoria: Number(formData.get("id_categoria")),
    nombre: formData.get("nombre"),
    descripcion_corta: formData.get("descripcion_corta") || "",
    descripcion_larga: formData.get("descripcion_larga") || null,
    precio: Number(formData.get("precio")),
    presentacion: formData.get("presentacion") || null,
    estado: formData.get("estado"),
    anticipacion_horas: Number(formData.get("anticipacion_horas")),
    ingredientes: JSON.parse(formData.get("ingredientes") || "[]"),
    alergenos: JSON.parse(formData.get("alergenos") || "[]"),
    inclusivo: JSON.parse(formData.get("inclusivo") || "[]"),
    destacado: formData.get("destacado") === "true",
    variantes: variantes.map((variante, i) => ({ id_variante: Date.now() + i, ...variante })),
  };
}

const mock = {
  async listarCategorias() {
    await esperar(150);
    return CATEGORIAS_MOCK;
  },

  async listarProductos() {
    await esperar();
    return leerMock().filter((p) => !p.eliminado).map(conCategoria);
  },

  async obtenerProducto(id) {
    await esperar();
    return conCategoria(buscarOFallar(leerMock(), id));
  },

  async crearProducto(formData) {
    await esperar();
    const productos = leerMock();
    const nuevo = {
      id_producto: Math.max(0, ...productos.map((p) => p.id_producto)) + 1,
      // El mock no guarda el archivo: el listado muestra el marcador de "sin imagen"
      imagen_url: null,
      fecha_alta: new Date().toISOString(),
      eliminado: false,
      ...camposDesdeFormData(formData),
    };
    guardarMock([...productos, nuevo]);
    return nuevo;
  },

  async actualizarProducto(id, formData) {
    await esperar();
    const productos = leerMock();
    // Conserva imagen_url: el mock no guarda archivos
    const actualizado = { ...buscarOFallar(productos, id), ...camposDesdeFormData(formData) };
    guardarMock(productos.map((p) => (p.id_producto === actualizado.id_producto ? actualizado : p)));
    return actualizado;
  },

  async cambiarEstado(id, estado) {
    await esperar();
    const productos = leerMock();
    const actualizado = { ...buscarOFallar(productos, id), estado };
    guardarMock(productos.map((p) => (p.id_producto === actualizado.id_producto ? actualizado : p)));
    return actualizado;
  },

  async eliminarProducto(id) {
    await esperar();
    const productos = leerMock();
    const eliminado = { ...buscarOFallar(productos, id), eliminado: true };
    guardarMock(productos.map((p) => (p.id_producto === eliminado.id_producto ? eliminado : p)));
    return null;
  },
};
