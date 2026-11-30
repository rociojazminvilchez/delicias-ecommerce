import { Link } from "react-router-dom";
import "./ComoComprar.css";

export default function ComoComprar() {
  return (
    <section className="como-comprar">
      <h1>¡Bienvenidos a Delicias!</h1>
      <p className="como-comprar__subtitulo">
        Boutique Gourmet de Pastelería Clásica y de Autor
      </p>

      <p>
        En este sitio podrán armar su pedido de tortas por encargo, tartas
        frutales, viennoiserie y masa madre.
      </p>

      <h2>Para armar tu pedido seguí estos pasos:</h2>

      <ol className="como-comprar__pasos">
        <li>
          Navegá nuestro menú de cosas ricas desde el{" "}
          <Link to="/catalogo" className="como-comprar__link">
           catálogo
          </Link> . 
          </li>
        <li>
          Seleccioná el o los productos que quieras encargar y hacé clic en
          “Agregar al pedido”.
        </li>
        <li>
          Cuando quieras terminar, andá al { " "}
          <Link to="/carrito" className="como-comprar__link">
           carrito
          </Link> , donde vas a poder ver todos
          los productos que seleccionaste y el precio total de tu compra.
        </li>
        <li>
          Apretá “Elegir fecha de retiro”, controlá que el pedido esté correcto
          y completá los datos de retiro. Después apretá “Seleccionar medio de
          pago” y elegí el que más te quede cómodo para abonar. Por último,
          seleccioná “Confirmar pedido”.
        </li>
        <li>
          Automáticamente nos llegará tu pedido con todo lo que encargaste, y a
          vos te va a llegar por mail la confirmación con un número de pedido o
          un código QR para retirarlo.
        </li>
        <li>¡Y listo!</li>
      </ol>

      <p className="como-comprar__cierre">
        Ahora solo queda esperar el día elegido y disfrutar de tus delicias favoritas.
      </p>

      <Link to="/catalogo" className="como-comprar__boton">
        Ver productos
      </Link>
    </section>
  );
}
