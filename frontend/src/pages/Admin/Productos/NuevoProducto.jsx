import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProductoForm from "./ProductoForm";
import { armarFormData, crearProducto } from "../../../services/productosApi";

export default function NuevoProducto() {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);
  const [errorServidor, setErrorServidor] = useState("");

  async function guardar(valores) {
    const formData = armarFormData(valores);

    // Mientras se desarrolla, muestra en la consola lo que se envía al backend
    if (import.meta.env.DEV) {
      console.table(
        [...formData.entries()].map(([campo, valor]) => ({
          campo,
          valor: valor instanceof File ? `${valor.name} (${Math.round(valor.size / 1024)} KB)` : valor,
        }))
      );
    }

    setCargando(true);
    setErrorServidor("");

    try {
      await crearProducto(formData);
      navigate("/admin/productos");
    } catch (error) {
      // fetch lanza TypeError cuando no puede conectarse con el servidor
      if (error instanceof TypeError) {
        setErrorServidor(
          "No se pudo conectar con el servidor. Los datos del formulario se muestran en la consola del navegador."
        );
      } else {
        setErrorServidor(error.message);
      }
    } finally {
      setCargando(false);
    }
  }

  return (
    <section className="admin-producto">
      <Link to="/admin/productos" className="admin-producto__volver">
        ← Volver a productos
      </Link>
      <h1>Nuevo producto</h1>

      <ProductoForm
        onSubmit={guardar}
        textoBoton="Guardar producto"
        cargando={cargando}
        errorServidor={errorServidor}
      />
    </section>
  );
}
