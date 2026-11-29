import { createContext, useContext, useState } from "react";

const CarritoContext = createContext(null);

export function CarritoProvider({ children }) {
  
  const [carrito, setCarrito] = useState([]);

  function agregar(item) {
  const clave = `${item.id}-${item.variante}`;

  setCarrito((actual) => {
    const existente = actual.find((linea) => linea.clave === clave);

    if (existente) {
      return actual.map((linea) => {
        if (linea.clave === clave) {
          return { ...linea, cantidad: linea.cantidad + 1 };
        }
        return linea;
      });
    }

    return [...actual, { ...item, clave, cantidad: 1 }];
  });
}

  const valor = { carrito, agregar };

  return (
    <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>
  );
}



export function useCarrito() {
  return useContext(CarritoContext);
}