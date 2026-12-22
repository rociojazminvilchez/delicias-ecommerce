import { useEffect, useRef, useState } from "react";
import { listarCategorias } from "../../../services/productosApi";
import "./ProductoForm.css";

import { enfocarPrimerError, propsDeError } from "../../../utils/validaciones";

const PRECIO_MAXIMO = 10_000_000;
const LARGO_MINIMO_VARIANTE = 2;

function validarPrecio(texto) {
  if (texto === "") return "El precio es obligatorio.";
  const numero = Number(texto);
  if (!Number.isFinite(numero)) return "Ingresá un número válido.";
  if (numero <= 0) return "El precio tiene que ser mayor a 0.";
  if (numero > PRECIO_MAXIMO) return `El precio no puede superar $${PRECIO_MAXIMO.toLocaleString("es-AR")}.`;
  if (!/^\d+(\.\d{1,2})?$/.test(texto)) return "Usá como máximo 2 decimales.";
  return null;
}
// Formulario de producto. Lo usan el alta (NuevoProducto) y la edición (EditarProducto).
//
// Props:
//   valoresIniciales  valores para precargar (en edición); mismas claves que VALORES_VACIOS,
//                     más imagenUrl con la imagen actual del producto
//   onSubmit(valores) se llama con los valores ya validados
//   textoBoton        texto del botón de guardar
//   cargando          true mientras se guarda: deshabilita el botón
//   errorServidor     mensaje de error del servidor, se muestra arriba del botón
//   esEdicion         en edición la imagen no es obligatoria (ya tiene una)

const VALORES_VACIOS = {
  imagen: null,
  nombre: "",
  idCategoria: "",
  precio: "",
  descripcionCorta: "",
  descripcion: "",
  presentacion: "",
  anticipacionHoras: "24",
  ingredientes: "",
  alergenos: [],
  inclusivo: [],
  variantes: [],
  destacado: false,
  estado: "borrador",
};
const OPCIONES_ANTICIPACION = ["24", "36", "48"];

const ALERGENOS = ["gluten", "lácteos", "huevo", "frutos secos"];

const OPCIONES_INCLUSIVAS = [
  { valor: "sin-lacteos", nombre: "Sin lácteos" },
  { valor: "sin-azucar-refinada", nombre: "Sin azúcar refinada" },
  { valor: "sin-tacc", nombre: "Sin TACC" },
];

const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp"];
const TAMANO_MAXIMO_IMAGEN = 5 * 1024 * 1024; // 5 MB
const MAXIMO_DESCRIPCION_CORTA = 255;

let ultimoIdVariante = 0;
// id identifica la fila en pantalla; idVariante es el id de la base (null si es nueva)
function nuevaVariante(nombre = "", precio = "", idVariante = null) {
  ultimoIdVariante += 1;
  return { id: ultimoIdVariante, idVariante, nombre, precio };
}

function validarImagen(archivo) {
  if (!TIPOS_IMAGEN.includes(archivo.type)) {
    return "La imagen tiene que ser JPG, PNG o WEBP.";
  }
  if (archivo.size > TAMANO_MAXIMO_IMAGEN) {
    return "La imagen no puede pesar más de 5 MB.";
  }
  return null;
}


function validar(valores, esEdicion) {
  const errores = {};

  if (!valores.imagen && !esEdicion) {
    errores.imagen = "Elegí una imagen para el producto.";
  }
  if (!valores.nombre.trim()) {
    errores.nombre = "El nombre es obligatorio.";
  }
  if (!valores.idCategoria) {
    errores.idCategoria = "Elegí una categoría.";
  }

  const errorPrecio = validarPrecio(valores.precio);
  if (errorPrecio) errores.precio = errorPrecio;

  if (valores.descripcionCorta.length > MAXIMO_DESCRIPCION_CORTA) {
    errores.descripcionCorta = `Máximo ${MAXIMO_DESCRIPCION_CORTA} caracteres.`;
  }

  const horas = Number(valores.anticipacionHoras);
  if (valores.anticipacionHoras === "" || !Number.isInteger(horas) || horas < 0) {
    errores.anticipacionHoras = "Ingresá una cantidad de horas entera, 0 o más.";
  }

  // Variantes: cada fila puede tener error de nombre y de precio a la vez
  const erroresVariantes = {};
  const nombresVistos = new Set();
  valores.variantes.forEach((variante) => {
    const errorFila = {};
    const nombre = variante.nombre.trim().toLowerCase();

    if (!nombre) {
      errorFila.nombre = "Completá el nombre de la variante.";
    } else if (nombre.length < LARGO_MINIMO_VARIANTE) {
      errorFila.nombre = `El nombre necesita al menos ${LARGO_MINIMO_VARIANTE} caracteres.`;
    } else if (nombresVistos.has(nombre)) {
      errorFila.nombre = "Ya hay otra variante con este nombre.";
    }
    if (nombre) nombresVistos.add(nombre);

    const errorPrecioVariante = validarPrecio(variante.precio);
    if (errorPrecioVariante) errorFila.precio = errorPrecioVariante;

    if (Object.keys(errorFila).length > 0) erroresVariantes[variante.id] = errorFila;
  });
  if (Object.keys(erroresVariantes).length > 0) {
    errores.variantes = erroresVariantes;
  }

  return errores;
}

export default function ProductoForm({
  valoresIniciales = {},
  onSubmit,
  textoBoton = "Guardar producto",
  cargando = false,
  errorServidor = "",
  esEdicion = false,
}) {
  const [valores, setValores] = useState(() => ({
    ...VALORES_VACIOS,
    ...valoresIniciales,
    variantes: (valoresIniciales.variantes || []).map((v) =>
      nuevaVariante(v.nombre, String(v.precio), v.idVariante)
    ),
  }));
  const [errores, setErrores] = useState({});
  const [vistaPrevia, setVistaPrevia] = useState(valoresIniciales.imagenUrl || null);
  const [categorias, setCategorias] = useState([]);
  const [errorCategorias, setErrorCategorias] = useState(false);

  // Guarda la URL temporal de la imagen para poder liberarla al cambiarla o al salir
  const urlTemporal = useRef(null);

  useEffect(() => {
    let cancelado = false;

    listarCategorias()
      .then((datos) => {
        if (!cancelado) setCategorias(datos);
      })
      .catch(() => {
        if (!cancelado) setErrorCategorias(true);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  // Al salir de la pantalla, libera la URL temporal de la vista previa
  useEffect(() => {
    return () => {
      if (urlTemporal.current) URL.revokeObjectURL(urlTemporal.current);
    };
  }, []);

  function cambiarCampo(campo, valor) {
    setValores((actuales) => ({ ...actuales, [campo]: valor }));
    // Al corregir un campo, deja de mostrarse su error
    setErrores((actuales) => (actuales[campo] ? { ...actuales, [campo]: undefined } : actuales));
  }

  // Agrega o quita un valor de una lista (alérgenos, opciones inclusivas)
  function alternarEnLista(campo, valor) {
    setValores((actuales) => {
      const lista = actuales[campo];
      const nuevaLista = lista.includes(valor)
        ? lista.filter((item) => item !== valor)
        : [...lista, valor];
      return { ...actuales, [campo]: nuevaLista };
    });
  }

  function elegirImagen(e) {
    const archivo = e.target.files[0];
    if (!archivo) return;

    const error = validarImagen(archivo);
    if (error) {
      setErrores((actuales) => ({ ...actuales, imagen: error }));
      e.target.value = "";
      return;
    }

    if (urlTemporal.current) URL.revokeObjectURL(urlTemporal.current);
    urlTemporal.current = URL.createObjectURL(archivo);

    setVistaPrevia(urlTemporal.current);
    setErrores((actuales) => ({ ...actuales, imagen: undefined }));
    cambiarCampo("imagen", archivo);
  }

  function agregarVariante() {
    cambiarCampo("variantes", [...valores.variantes, nuevaVariante()]);
  }



  function limpiarErrorVariante(id, campo) {
    setErrores((actuales) => {
      const fila = actuales.variantes?.[id];
      if (!fila || (campo && !fila[campo])) return actuales;

      const nuevasFilas = { ...actuales.variantes };
      if (campo) nuevasFilas[id] = { ...fila, [campo]: undefined };
      else delete nuevasFilas[id];

      // Si la fila ya no tiene errores, se borra
      if (nuevasFilas[id] && !nuevasFilas[id].nombre && !nuevasFilas[id].precio) delete nuevasFilas[id];

      return {
        ...actuales,
        variantes: Object.keys(nuevasFilas).length ? nuevasFilas : undefined,
      };
    });
  }

  function cambiarVariante(id, campo, valor) {
    setValores((actuales) => ({
      ...actuales,
      variantes: actuales.variantes.map((v) => (v.id === id ? { ...v, [campo]: valor } : v)),
    }));
    limpiarErrorVariante(id, campo);
  }

  function quitarVariante(id) {
    setValores((actuales) => ({
      ...actuales,
      variantes: actuales.variantes.filter((v) => v.id !== id),
    }));
    limpiarErrorVariante(id);
  }

  const refFormulario = useRef(null);
  function enviar(e) {
    e.preventDefault();
    const nuevosErrores = validar(valores, esEdicion);
    setErrores(nuevosErrores);

    if (Object.keys(nuevosErrores).length === 0) {
      onSubmit(valores);
    } else {
      enfocarPrimerError(refFormulario.current);
    }
  }

  const hayErrores = Object.values(errores).some(Boolean);
  const caracteresDescripcion = valores.descripcionCorta.length;

  return (
    <form ref={refFormulario} className="producto-form" onSubmit={enviar} noValidate>
      <div className="producto-form__columna">
        <fieldset className="producto-form__bloque">
          <legend>Imagen</legend>

          <div className="producto-form__vista-previa">
            {vistaPrevia ? (
              <img src={vistaPrevia} alt="Vista previa del producto" />
            ) : (
              <span>Sin imagen</span>
            )}
          </div>

          <label className="producto-form__archivo">
            {vistaPrevia ? "Cambiar imagen" : "Elegir imagen"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={elegirImagen}
              {...propsDeError(errores, "imagen")}

            />
          </label>
          <p className="producto-form__ayuda">JPG, PNG o WEBP, hasta 5 MB.</p>
          {errores.imagen && <p className="producto-form__error" id="error-imagen">{errores.imagen}</p>}
        </fieldset>

        <fieldset className="producto-form__bloque">
          <legend>Publicación</legend>

          <label className="producto-form__campo">
            Estado
            <select
              value={valores.estado}
              onChange={(e) => cambiarCampo("estado", e.target.value)}
            >
              <option value="borrador">Borrador</option>
              <option value="publicado">Publicado</option>
            </select>
          </label>
          <p className="producto-form__ayuda">
            Los borradores no se muestran en la tienda.
          </p>

          <label className="producto-form__check">
            <input
              type="checkbox"
              checked={valores.destacado}
              onChange={(e) => cambiarCampo("destacado", e.target.checked)}
            />
            Destacado en "Favoritos de la semana"
          </label>
        </fieldset>
      </div>

      <div className="producto-form__columna">
        <fieldset className="producto-form__bloque">
          <legend>Datos del producto</legend>

          <label className="producto-form__campo">
            Nombre *
            <input
              type="text"
              maxLength={100}
              value={valores.nombre}
              onChange={(e) => cambiarCampo("nombre", e.target.value)}
              {...propsDeError(errores, "nombre")}
            />
          </label>
          {errores.nombre && <p className="producto-form__error" id="error-nombre">{errores.nombre}</p>}

          <label className="producto-form__campo">
            Categoría *
            <select
              value={valores.idCategoria}
              onChange={(e) => cambiarCampo("idCategoria", e.target.value)}
              {...propsDeError(errores, "idCategoria")}
            >
              <option value="">Elegí una categoría</option>
              {categorias.map((categoria) => (
                <option key={categoria.id_categoria} value={categoria.id_categoria}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </label>
          {errorCategorias && (
            <p className="producto-form__error">
              No se pudieron cargar las categorías. Revisá que el servidor esté funcionando.
            </p>
          )}
          {errores.idCategoria && (
            <p className="producto-form__error" id="error-idCategoria">
              {errores.idCategoria}
            </p>
          )}

          <div className="producto-form__fila">
            <div>
              <label className="producto-form__campo">
                Precio base ($) *
                <input
                  type="number"
                  min="0.01"
                  max={PRECIO_MAXIMO}
                  step="0.01"
                  value={valores.precio}
                  onChange={(e) => cambiarCampo("precio", e.target.value)}
                  {...propsDeError(errores, "precio")}
                />
              </label>
              {errores.precio && <p className="producto-form__error" id="error-precio">{errores.precio}</p>}
            </div>

            <div>
              <label className="producto-form__campo">
                Tiempo de pedido *
                <select
                  value={valores.anticipacionHoras}
                  onChange={(e) => cambiarCampo("anticipacionHoras", e.target.value)}
                  {...propsDeError(errores, "anticipacionHoras")}
                  
                >
                  {/* Si un producto viejo tiene otro valor, se muestra igual para no perderlo */}
                  {!OPCIONES_ANTICIPACION.includes(valores.anticipacionHoras) && (
                    <option value={valores.anticipacionHoras}>
                      {valores.anticipacionHoras} horas
                    </option>
                  )}
                  {OPCIONES_ANTICIPACION.map((horas) => (
                    <option key={horas} value={horas}>
                      {horas} horas
                    </option>
                  ))}
                </select>
              </label>
              {errores.anticipacionHoras && (
                <p className="producto-form__error" id="error-anticipacionHoras">
                  {errores.anticipacionHoras}
                </p>
              )}
            </div>
          </div>

          <label className="producto-form__campo">
            Descripción corta
            <input
              type="text"
              value={valores.descripcionCorta}
              onChange={(e) => cambiarCampo("descripcionCorta", e.target.value)}
              {...propsDeError(errores, "descripcionCorta")}
            />
          </label>
          <p
            className={
              caracteresDescripcion > MAXIMO_DESCRIPCION_CORTA
                ? "producto-form__contador producto-form__contador--excedido"
                : "producto-form__contador"
            }
          >
            {caracteresDescripcion}/{MAXIMO_DESCRIPCION_CORTA}
          </p>
          {errores.descripcionCorta && (
            <p className="producto-form__error" id="error-descripcionCorta">
              {errores.descripcionCorta}
            </p>
          )}

          <label className="producto-form__campo">
            Descripción larga
          
          </label>
        </fieldset>

        <fieldset className="producto-form__bloque">
          <legend>Presentación y variantes</legend>

          <label className="producto-form__campo">
            Presentación base
            <input
              type="text"
              maxLength={120}
              placeholder="Ej: Unidad, Entera"
              value={valores.presentacion}
              onChange={(e) => cambiarCampo("presentacion", e.target.value)}
             
            />
          </label>

          <p className="producto-form__ayuda">
            Agregá variantes si el producto se vende en distintos tamaños, cada uno con su precio.
          </p>

          {valores.variantes.map((variante) => {
            const errorFila = errores.variantes?.[variante.id];
            const idError = errorFila ? `error-variante-${variante.id}` : undefined;

            return (
              <div key={variante.id}>
                <div className="producto-form__variante">
                  <input
                    type="text"
                    maxLength={80}
                    placeholder="Ej: 8 porciones"
                    aria-label="Nombre de la variante"
                    value={variante.nombre}
                    onChange={(e) => cambiarVariante(variante.id, "nombre", e.target.value)}
                    aria-invalid={Boolean(errorFila?.nombre)}
                    aria-describedby={idError}
                  />
                  <input
                    type="number"
                    min="0.01"
                    max={PRECIO_MAXIMO}
                    step="0.01"
                    placeholder="Precio"
                    aria-label="Precio de la variante"
                    value={variante.precio}
                    onChange={(e) => cambiarVariante(variante.id, "precio", e.target.value)}
                    aria-invalid={Boolean(errorFila?.precio)}
                    aria-describedby={idError}
                  />
                  <button
                    type="button"
                    className="producto-form__quitar"
                    onClick={() => quitarVariante(variante.id)}
                  >
                    Quitar
                  </button>
                </div>

                {errorFila && (
                  <div id={idError}>
                    {errorFila.nombre && <p className="producto-form__error">{errorFila.nombre}</p>}
                    {errorFila.precio && <p className="producto-form__error">{errorFila.precio}</p>}
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="button"
            className="producto-form__agregar"
            onClick={agregarVariante}
          >
            + Agregar variante
          </button>
        </fieldset>

        <fieldset className="producto-form__bloque">
          <legend>Atributos del catálogo</legend>

          <label className="producto-form__campo">
            Ingredientes
            <input
              type="text"
              placeholder="Ej: harina, manteca, huevos"
              value={valores.ingredientes}
              onChange={(e) => cambiarCampo("ingredientes", e.target.value)}

            />
          </label>
          <p className="producto-form__ayuda">Separados por comas.</p>

          <p className="producto-form__subtitulo">Alérgenos</p>
          <div className="producto-form__opciones">
            {ALERGENOS.map((alergeno) => (
              <label key={alergeno} className="producto-form__check">
                <input
                  type="checkbox"
                  checked={valores.alergenos.includes(alergeno)}
                  onChange={() => alternarEnLista("alergenos", alergeno)}
                />
                {alergeno.charAt(0).toUpperCase() + alergeno.slice(1)}
              </label>
            ))}
          </div>

          <p className="producto-form__subtitulo">Opciones inclusivas</p>
          <div className="producto-form__opciones">
            {OPCIONES_INCLUSIVAS.map((opcion) => (
              <label key={opcion.valor} className="producto-form__check">
                <input
                  type="checkbox"
                  checked={valores.inclusivo.includes(opcion.valor)}
                  onChange={() => alternarEnLista("inclusivo", opcion.valor)}
                />
                {opcion.nombre}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="producto-form__pie">
        {hayErrores && (
          <p className="producto-form__error">Revisá los campos marcados antes de guardar.</p>
        )}
        {errorServidor && (
          <p className="producto-form__error-servidor" role="alert">
            {errorServidor}
          </p>
        )}
        <button type="submit" className="producto-form__guardar" disabled={cargando}>
          {cargando ? "Guardando..." : textoBoton}
        </button>
      </div>
    </form>
  );
}
