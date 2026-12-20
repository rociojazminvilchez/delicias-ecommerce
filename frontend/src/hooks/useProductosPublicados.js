import { useEffect, useState } from "react";
import { listarProductosPublicados } from "../services/productosApi";

// Carga los productos que se ven en la tienda. Lo usan Home y Catálogo.
// Se piden cada vez que se entra a la página, así siempre reflejan lo que definió el admin.
export function useProductosPublicados() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let cancelado = false;

    listarProductosPublicados()
      .then((datos) => {
        if (!cancelado) setProductos(datos);
      })
      .catch(() => {
        if (!cancelado) setError(true);
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [intento]);

  function reintentar() {
    setCargando(true);
    setError(false);
    setIntento((n) => n + 1);
  }

  return { productos, cargando, error, reintentar };
}
