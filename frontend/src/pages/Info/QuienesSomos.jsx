import { Link } from "react-router-dom";
import "./QuienesSomos.css";

const lineas = [
  {
    titulo: "Pastelería clásica y de autor",
    texto:
      "Tortas por encargo, tartas frutales y cheesecakes, pensados para tus celebraciones, desayunos y reuniones de fin de semana.",
    color: "#f4c6dc",
  },
  {
    titulo: "Viennoiserie laminada",
    texto:
      "Croissants, pain au chocolat y rolls, laminados con manteca real y horneados para que los retires recién hechos.",
    color: "#fde9a8",
  },
  {
    titulo: "Panadería de masa madre",
    texto:
      "Hogazas, focaccias y ciabattas con fermentaciones lentas, de entre 24 y 36 horas, para lograr sabor y miga de verdad.",
    color: "#c9e8d2",
  },
];

export default function QuienesSomos() {
  return (
    <section className="quienes">
      <h1>Quiénes somos</h1>
      <p className="quienes__subtitulo">
        Delicias, boutique gourmet de pastelería y panadería artesanal
      </p>

      <p>
        En Delicias trabajamos con ingredientes reales y con los tiempos que
        pide cada receta. Cada pieza se elabora a mano en nuestro obrador, con
        fermentaciones lentas, laminados con manteca real y horneadas
        escalonadas para que todo llegue a tus manos en su mejor momento.
      </p>

      <div className="quienes__lineas">
        {lineas.map((linea) => (
          <article
            key={linea.titulo}
            className="quienes__tarjeta"
            style={{ background: linea.color }}
          >
            <h3>{linea.titulo}</h3>
            <p>{linea.texto}</p>
          </article>
        ))}
      </div>

      <h2>Para todos los gustos</h2>
      <p>
        Sabemos que no todas las personas pueden comer lo mismo, así que
        también elaboramos opciones sin lácteos y sin azúcar refinada, con
        aceite de oliva, chocolate de entre 55% y 70% y frutos secos, sin
        resignar calidad ni sabor.
      </p>

      <h2>Pedí a tu medida, retirá sin filas</h2>
      <p>
        Como trabajamos con tiempos de elaboración largos, te proponemos
        reservar con anticipación. Elegís los productos, el día y la franja
        horaria que mejor te quede, y pasás a retirarlos sin hacer cola.
      </p>

      <div className="quienes__info">
        <p>
          <strong>Horario:</strong> lunes a sábado de 8 a 20 hs
        </p>
        <p>
          <strong>Ciudad:</strong> San Luis
        </p>
      </div>

      <Link to="/catalogo" className="quienes__boton">
        Ver nuestros productos
      </Link>
    </section>
  );
}