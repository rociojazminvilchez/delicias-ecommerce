import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import productos from "../../data/productos.json";
import { useCarrito } from "../../context/CarritoContext";
import "./DetalleProducto.css";

const etiquetasInclusivo = {
  "sin-lacteos": "Sin lácteos",
  "sin-azucar-refinada": "Sin azúcar refinada",
  "sin-tacc": "Sin TACC",
};

export default function DetalleProducto() {
  const { id } = useParams();
  const [varianteElegida, setVarianteElegida] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const producto = productos.find((p) => p.id === parseInt(id));
  const { agregar } = useCarrito();
  const [nota, setNota] = useState("");

  if (!producto) {
    return (
      <section className="detalle">
        <h1>Producto no encontrado</h1>
        <Link to="/catalogo">Volver al catálogo</Link>
      </section>
    );
  }

  // Si no eligió nada, usamos la primera variante (o undefined si no tiene)
  const variante = varianteElegida ?? producto.variantes[0];

  // Si hay variante, su precio; si no, el del producto
  const precioActual = variante ? variante.precio : producto.precio;

  function agregarAlPedido() {
  agregar({
    id: producto.id,
    nombre: producto.nombre,
    precio: precioActual,
    variante: variante ? variante.nombre : null,
    cantidad: cantidad,
    nota: nota.trim(),
    anticipacionHoras: producto.anticipacionHoras,
  });
  setCantidad(1);
  setNota("");
 }

  return (
    <section className="detalle">
      <Link to="/catalogo" className="detalle__volver">
        ← Volver al catálogo
      </Link>

      <div className="detalle__grid">
        <div className="detalle__imagen">
          <img
            src={producto.imagen}
            alt={producto.nombre}
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        </div>

        <div className="detalle__info">
          <h1>{producto.nombre}</h1>
          <p className="detalle__precio">
            ${precioActual.toLocaleString("es-AR")}
          </p>
          <p className="detalle__descripcion">{producto.descripcion}</p>

          <div className="detalle__etiquetas">
            {producto.inclusivo.map((tipo) => (
              <span key={tipo} className="etiqueta etiqueta--verde">
                {etiquetasInclusivo[tipo]}
              </span>
            ))}
            <span className="etiqueta etiqueta--lila">
              🕐 Pedir con {producto.anticipacionHoras} hs de anticipación
            </span>
          </div>

          {producto.variantes.length > 0 && (
            <div className="detalle__bloque">
              <h3>Presentación</h3>
              <div className="detalle__opciones">
                {producto.variantes.map((v) => (
                  <button
                    key={v.nombre}
                    className={
                      v.nombre === variante.nombre
                        ? "opcion opcion--activa"
                        : "opcion"
                    }
                    onClick={() => setVarianteElegida(v)}
                  >
                    {v.nombre}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="detalle__bloque detalle__retiro">
            <h3>Retiro</h3>
            <p>Elegís la fecha y la franja horaria al finalizar tu pedido.</p>
          </div> 

{/*Agregamos el bloque de personalizacion solo si el producto es una torta*/}

        {producto.categoria === "tortas" && (
          <div className="detalle__bloque">
            <h3>Personalización</h3>
            <textarea
            className="detalle__nota"
            placeholder="Ingrese un mensaje para la torta (opcional)"
            maxLength={80}
            rows={2}
            value={nota}
            onChange={(e) => setNota(e.target.value)} />
          </div>
        )}

{ /* Boton para agregar cantidad al pedido */}   
          <div className="detalle__compra">
            <div className="cantidad">
              <button onClick={() => setCantidad(Math.max(1, cantidad - 1))}>
                −
              </button>
              <span>{cantidad}</span>
              <button onClick={() => setCantidad(cantidad + 1)}>+</button>
            </div>
            <button className="detalle__agregar" onClick={agregarAlPedido}>
             Agregar al pedido
            </button>
          </div>

          <div className="detalle__bloque">
            <h3>Ingredientes</h3>
            <p>{producto.ingredientes.join(", ").replace(/^./, (c) => c.toUpperCase())+"."}</p>
          </div>

          <div className="detalle__bloque">
            <h3>Alérgenos</h3>
           <p>
            {producto.alergenos.length > 0
             ? producto.alergenos.join(", ").replace(/^./, (c) => c.toUpperCase())+"."
             : "No contiene alérgenos declarados."}
</p>
          </div>
        </div>
      </div>
    </section>
  );
}