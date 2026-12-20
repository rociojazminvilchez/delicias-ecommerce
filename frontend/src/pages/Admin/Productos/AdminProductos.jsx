import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  cambiarEstadoProducto,
  eliminarProducto,
  listarProductosAdmin,
  urlImagen,
} from "../../../services/productosApi";
import "./AdminProductos.css";

const FILTROS = [
  { valor: "todos", texto: "Todos" },
  { valor: "publicado", texto: "Publicados" },
  { valor: "borrador", texto: "Borradores" },
];

function formatearFecha(fecha) {
  if (!fecha) return "—";
  return new Date(fecha).toLocaleDateString("es-AR");
}

// Saca tildes y mayúsculas para que "pasteleria" encuentre "Pastelería"
function normalizar(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

// Miniatura con un marcador si no hay imagen o si no carga
function Miniatura({ producto }) {
  const src = urlImagen(producto.imagen_url);
  const [fallo, setFallo] = useState(false);

  if (!src || fallo) {
    return (
      <span className="admin-productos__miniatura admin-productos__miniatura--vacia" aria-hidden="true">
        🧁
      </span>
    );
  }

  return (
    <img
      className="admin-productos__miniatura"
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFallo(true)}
    />
  );
}

export default function AdminProductos() {
  const navigate = useNavigate();

  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  // Cambia para volver a pedir el listado (botón "Reintentar")
  const [intento, setIntento] = useState(0);

  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("todos");

  // id de la fila que tiene un PATCH o DELETE en curso
  const [procesandoId, setProcesandoId] = useState(null);
  const [aviso, setAviso] = useState(null);

  const [productoAEliminar, setProductoAEliminar] = useState(null);
  const [errorEliminar, setErrorEliminar] = useState("");
  const dialogo = useRef(null);

  useEffect(() => {
    let cancelado = false;

    listarProductosAdmin()
      .then((datos) => {
        if (cancelado) return;
        setProductos(datos);
        setErrorCarga("");
      })
      .catch((error) => {
        if (cancelado) return;
        setErrorCarga(
          error instanceof TypeError
            ? "No se pudo conectar con el servidor."
            : error.message
        );
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [intento]);

  // El aviso se oculta solo después de unos segundos
  useEffect(() => {
    if (!aviso) return;
    const temporizador = setTimeout(() => setAviso(null), 3500);
    return () => clearTimeout(temporizador);
  }, [aviso]);

  // Abre o cierra el diálogo nativo según haya un producto elegido para eliminar
  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    if (productoAEliminar && !elemento.open) elemento.showModal();
    if (!productoAEliminar && elemento.open) elemento.close();
  }, [productoAEliminar]);

  function reintentar() {
    setCargando(true);
    setErrorCarga("");
    setIntento((n) => n + 1);
  }

  async function alternarEstado(producto) {
    const nuevoEstado = producto.estado === "publicado" ? "borrador" : "publicado";
    setProcesandoId(producto.id_producto);

    try {
      await cambiarEstadoProducto(producto.id_producto, nuevoEstado);
      setProductos((lista) =>
        lista.map((p) =>
          p.id_producto === producto.id_producto ? { ...p, estado: nuevoEstado } : p
        )
      );
      setAviso({
        tipo: "ok",
        texto:
          nuevoEstado === "publicado"
            ? `"${producto.nombre}" ya está publicado.`
            : `"${producto.nombre}" pasó a borrador.`,
      });
    } catch (error) {
      setAviso({ tipo: "error", texto: `No se pudo cambiar el estado: ${error.message}` });
    } finally {
      setProcesandoId(null);
    }
  }

  function pedirConfirmacion(producto) {
    setErrorEliminar("");
    setProductoAEliminar(producto);
  }

  function cerrarDialogo() {
    // Mientras se está eliminando, el diálogo no se cierra
    if (procesandoId) return;
    setProductoAEliminar(null);
  }

  async function confirmarEliminacion() {
    const producto = productoAEliminar;
    setProcesandoId(producto.id_producto);
    setErrorEliminar("");

    try {
      await eliminarProducto(producto.id_producto);
      // Se quita del listado solo cuando el backend respondió bien
      setProductos((lista) => lista.filter((p) => p.id_producto !== producto.id_producto));
      setProductoAEliminar(null);
      setAviso({ tipo: "ok", texto: `Se eliminó "${producto.nombre}".` });
    } catch (error) {
      setErrorEliminar(
        error instanceof TypeError ? "No se pudo conectar con el servidor." : error.message
      );
    } finally {
      setProcesandoId(null);
    }
  }

  const textoBuscado = normalizar(busqueda.trim());
  const productosVisibles = productos.filter(
    (p) =>
      (filtro === "todos" || p.estado === filtro) &&
      normalizar(p.nombre).includes(textoBuscado)
  );

  function contenido() {
    if (cargando) {
      return <p className="admin-productos__mensaje" role="status">Cargando productos...</p>;
    }

    if (errorCarga) {
      return (
        <div className="admin-productos__mensaje admin-productos__mensaje--error" role="alert">
          <p>No se pudieron cargar los productos. {errorCarga}</p>
          <button type="button" className="admin-productos__boton" onClick={reintentar}>
            Reintentar
          </button>
        </div>
      );
    }

    if (productos.length === 0) {
      return (
        <div className="admin-productos__mensaje">
          <p>Todavía no hay productos cargados.</p>
          <Link to="/admin/productos/nuevo" className="admin-productos__boton admin-productos__boton--principal">
            Cargar el primero
          </Link>
        </div>
      );
    }

    if (productosVisibles.length === 0) {
      return (
        <p className="admin-productos__mensaje">
          No hay productos que coincidan con la búsqueda o el filtro.
        </p>
      );
    }

    return (
      <div className="admin-productos__tabla-contenedor">
        <table className="admin-productos__tabla">
          <thead>
            <tr>
              <th scope="col">Imagen</th>
              <th scope="col">ID</th>
              <th scope="col">Nombre</th>
              <th scope="col">Estado</th>
              <th scope="col">Fecha de alta</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productosVisibles.map((producto) => {
              const publicado = producto.estado === "publicado";
              const procesando = procesandoId === producto.id_producto;

              return (
                <tr key={producto.id_producto}>
                  <td className="admin-productos__celda-imagen">
                    <Miniatura producto={producto} />
                  </td>
                  <td data-titulo="ID">#{producto.id_producto}</td>
                  <td data-titulo="Nombre" className="admin-productos__nombre">
                    {producto.nombre}
                  </td>
                  <td data-titulo="Estado">
                    <span
                      className={`admin-productos__estado admin-productos__estado--${
                        publicado ? "publicado" : "borrador"
                      }`}
                    >
                      {publicado ? "Publicado" : "Borrador"}
                    </span>
                  </td>
                  <td data-titulo="Alta">{formatearFecha(producto.fecha_alta)}</td>
                  <td className="admin-productos__celda-acciones">
                    <div className="admin-productos__acciones">
                      <button
                        type="button"
                        className="admin-productos__boton"
                        onClick={() => alternarEstado(producto)}
                        disabled={procesando}
                      >
                        {procesando ? "Guardando..." : publicado ? "Pasar a borrador" : "Publicar"}
                      </button>
                      <button
                        type="button"
                        className="admin-productos__boton"
                        onClick={() => navigate(`/admin/productos/${producto.id_producto}/editar`)}
                        disabled={procesando}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="admin-productos__boton admin-productos__boton--peligro"
                        onClick={() => pedirConfirmacion(producto)}
                        disabled={procesando}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <section className="admin-productos">
      <div className="admin-productos__encabezado">
        <h1>Productos</h1>
        <Link to="/admin/productos/nuevo" className="admin-productos__boton admin-productos__boton--principal">
          + Nuevo producto
        </Link>
      </div>

      <div className="admin-productos__herramientas">
        <label className="admin-productos__buscador">
          <span className="admin-productos__oculto">Buscar por nombre</span>
          <input
            type="search"
            placeholder="Buscar por nombre..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </label>

        <div className="admin-productos__filtros" role="group" aria-label="Filtrar por estado">
          {FILTROS.map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              className="admin-productos__filtro"
              aria-pressed={filtro === opcion.valor}
              onClick={() => setFiltro(opcion.valor)}
            >
              {opcion.texto}
            </button>
          ))}
        </div>
      </div>

      {contenido()}

      {aviso && (
        <p
          className={`admin-productos__aviso admin-productos__aviso--${aviso.tipo}`}
          role={aviso.tipo === "error" ? "alert" : "status"}
        >
          {aviso.texto}
        </p>
      )}

      <dialog
        ref={dialogo}
        className="admin-productos__dialogo"
        aria-labelledby="titulo-eliminar"
        onCancel={(e) => {
          // Tecla Escape
          e.preventDefault();
          cerrarDialogo();
        }}
      >
        {productoAEliminar && (
          <>
            <h2 id="titulo-eliminar">¿Eliminar este producto?</h2>
            <p>
              Vas a eliminar <strong>{productoAEliminar.nombre}</strong> (#
              {productoAEliminar.id_producto}). Esta acción no se puede deshacer.
            </p>

            {errorEliminar && (
              <p className="admin-productos__dialogo-error" role="alert">
                {errorEliminar}
              </p>
            )}

            <div className="admin-productos__dialogo-botones">
              <button
                type="button"
                className="admin-productos__boton"
                onClick={cerrarDialogo}
                disabled={Boolean(procesandoId)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="admin-productos__boton admin-productos__boton--peligro-lleno"
                onClick={confirmarEliminacion}
                disabled={Boolean(procesandoId)}
              >
                {procesandoId ? "Eliminando..." : "Sí, eliminar"}
              </button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
