import { Link } from "react-router-dom";
import "./ProductCard.css";

function formatear(numero) {
  return "$" + numero.toLocaleString("es-AR");
}

export default function ProductCard({ producto }) {
  let textoPrecio = formatear(producto.precio);

  if (producto.variantes.length > 0) {
    const precios = producto.variantes.map((v) => v.precio);
    const menor = Math.min(...precios);
    const mayor = Math.max(...precios);

    if (menor !== mayor) {
      textoPrecio = `${formatear(menor)} - ${formatear(mayor)}`;
    }
  }

  return (
    <Link to={`/producto/${producto.id}`} className="product-card">
      <div className="product-card__img">
        <img
         src={producto.imagen}
         alt={producto.nombre}
          onError={(e) => {
            e.target.style.display = "none";
        }}
  />
  <span className="product-card__overlay">Ver detalle</span>
</div>
      <div className="product-card__info">
        <span className="product-card__nombre">{producto.nombre}</span>
        <span className="product-card__precio">{textoPrecio}</span>
      </div>
    </Link>
  );
}