import { Link } from "react-router-dom";
import { useCarrito } from "../../context/CarritoContext";
import "./Carrito.css";

export default function Carrito() {
  const { carrito, cambiarCantidad, quitar, total } = useCarrito();

  if (carrito.length === 0) {
    return (
      <section className="carrito carrito--vacio">
        <h1>Tu carrito está vacío</h1>
        <p>Todavía no agregaste productos.</p>
        <Link to="/catalogo" className="carrito__boton">
          Ver productos
        </Link>
      </section>
    );
  }

  return (
    <section className="carrito">
      <h1>Tu carrito</h1>

      <div className="carrito__lista">
        {carrito.map((linea) => (
          <article key={linea.clave} className="linea">
            <div className="linea__info">
              <h3>{linea.nombre}</h3>
              {linea.variante && (
                <p className="linea__variante">{linea.variante}</p>
              )}
              
              {linea.nota && ( <p className="linea__nota">Mensaje: "{linea.nota}"</p>)}
              
              <p className="linea__precio">
                ${linea.precio.toLocaleString("es-AR")} c/u
              </p>
            </div>

            <div className="cantidad">
              <button
                onClick={() => cambiarCantidad(linea.clave, linea.cantidad - 1)}
              >
                −
              </button>
              <span>{linea.cantidad}</span>
              <button
                onClick={() => cambiarCantidad(linea.clave, linea.cantidad + 1)}
              >
                +
              </button>
            </div>

            <p className="linea__subtotal">
              ${(linea.precio * linea.cantidad).toLocaleString("es-AR")}
            </p>

            <button className="linea__quitar" onClick={() => quitar(linea.clave)}>
              Quitar
</button>
          </article>
        ))}
      </div>

      <div className="carrito__resumen">
        <p className="carrito__total">
          Total: <strong>${total.toLocaleString("es-AR")}</strong>
        </p>
        <Link to="/retiro" className="carrito__boton">
          Elegir fecha de retiro
        </Link>
      </div>
    </section>
  );
}