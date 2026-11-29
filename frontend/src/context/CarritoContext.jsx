import { createContext, useContext, useEffect, useState } from "react";

const CarritoContext = createContext(null);

// Lee el carrito guardado en el navegador (si hay uno)
function leerGuardado() {
  try {
    const guardado = localStorage.getItem("carrito");
    return guardado ? JSON.parse(guardado) : [];
  } catch {
    return [];
  }
}

export function CarritoProvider({ children }) {
  const [carrito, setCarrito] = useState(leerGuardado);

  // Cada vez que el carrito cambia, lo guardamos para que no se pierda al recargar
  useEffect(() => {
    localStorage.setItem("carrito", JSON.stringify(carrito));
  }, [carrito]);

  function agregar(item) {
    const clave = `${item.id}-${item.variante}-${item.nota || ""}`;
    const cantidad = item.cantidad || 1;

    setCarrito((actual) => {
      const existente = actual.find((linea) => linea.clave === clave);

      if (existente) {
        return actual.map((linea) => {
          if (linea.clave === clave) {
            return { ...linea, cantidad: linea.cantidad + cantidad };
          }
          return linea;
        });
      }

      return [...actual, { ...item, clave, cantidad }];
    });
  }

  function quitar(clave) {
    setCarrito((actual) => actual.filter((linea) => linea.clave !== clave));
  }

  function cambiarCantidad(clave, cantidad) {
    // Si baja de 1, directamente se quita la línea
    if (cantidad < 1) {
      quitar(clave);
      return;
    }
    setCarrito((actual) =>
      actual.map((linea) =>
        linea.clave === clave ? { ...linea, cantidad } : linea
      )
    );
  }

  function vaciar() {
    setCarrito([]);
  }

  // Valores calculados a partir del carrito
  const total = carrito.reduce(
    (suma, linea) => suma + linea.precio * linea.cantidad,
    0
  );

  const cantidadTotal = carrito.reduce(
    (suma, linea) => suma + linea.cantidad,
    0
  );

  const anticipacionMaxima = carrito.reduce(
    (max, linea) => Math.max(max, linea.anticipacionHoras || 0),
    0
  );

  const valor = {
    carrito,
    agregar,
    quitar,
    cambiarCantidad,
    vaciar,
    total,
    cantidadTotal,
    anticipacionMaxima,
  };

  return (
    <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>
  );
}

export function useCarrito() {
  return useContext(CarritoContext);
}