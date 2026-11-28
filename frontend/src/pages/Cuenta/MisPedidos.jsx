import "./MisPedidos.css";

export default function MisPedidos() {
  const pedidos = [
    {
      id: 1,
      producto: "Torta de chocolate",
      fecha: "10/12/2026",
      total: 24000,
      estado: "Confirmado",
    },
    {
      id: 2,
      producto: "Cheesecake",
      fecha: "15/12/2026",
      total: 18000,
      estado: "En preparación",
    },
  ];

  return (
    <div className="pedidos-container">
      <h1>Mis pedidos</h1>

      {pedidos.map((pedido) => (
        <div
          key={pedido.id}
          className="pedido-card"
        >
          <h3>{pedido.producto}</h3>

          <p>Fecha: {pedido.fecha}</p>

          <p>Total: ${pedido.total}</p>

          <p>Estado: {pedido.estado}</p>
        </div>
      ))}
    </div>
  );
}