import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProductoForm from "./ProductoForm";
import {
  actualizarProducto,
  armarFormData,
  obtenerProductoPorId,
  valoresDesdeProducto,
} from "../../../services/productosApi";

// La key hace que, al cambiar de producto, el formulario arranque de cero
export default function EditarProducto() {
  const { id } = useParams();
  return <EdicionDeProducto key={id} id={id} />;
}

function EdicionDeProducto({ id }) {
  const navigate = useNavigate();
  const [producto, setProducto] = useState(null);
  const [errorCarga, setErrorCarga] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [errorServidor, setErrorServidor] = useState("");

  useEffect(() => {
    let cancelado = false;

    obtenerProductoPorId(id)
      .then((datos) => {
        if (!cancelado) setProducto(datos);
      })
      .catch((error) => {
        if (cancelado) return;
        if (error.status === 404 || error.status === 400) {
          setErrorCarga("Este producto no existe o fue eliminado.");
        } else if (error instanceof TypeError) {
          setErrorCarga("No se pudo conectar con el servidor.");
        } else {
          setErrorCarga(error.message);
        }
      });

    return () => {
      cancelado = true;
    };
  }, [id]);

  async function guardar(valores) {
    setGuardando(true);
    setErrorServidor("");

    try {
      // armarFormData solo agrega la imagen si se eligió una nueva
      await actualizarProducto(id, armarFormData(valores));
      navigate("/admin/productos");
    } catch (error) {
      setErrorServidor(
        error instanceof TypeError
          ? "No se pudo conectar con el servidor. Los cambios no se guardaron."
          : error.message
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="admin-producto">
      <Link to="/admin/productos" className="admin-producto__volver">
        ← Volver a productos
      </Link>
      <h1>Editar producto</h1>

      {errorCarga && (
        <p className="producto-form__error-servidor" role="alert">
          {errorCarga}
        </p>
      )}

      {!errorCarga && !producto && <p role="status">Cargando producto...</p>}

      {producto && (
        <ProductoForm
          valoresIniciales={valoresDesdeProducto(producto)}
          onSubmit={guardar}
          textoBoton="Guardar cambios"
          cargando={guardando}
          errorServidor={errorServidor}
          esEdicion
        />
      )}
    </section>
  );
}
