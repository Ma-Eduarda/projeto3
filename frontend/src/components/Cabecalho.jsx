function Cabecalho() {
  return (
    <header className="topo">
      <h1>Cantina da Fila</h1>
      <p>Cliente → API → RabbitMQ (fila) → Cozinha (worker) → Postgres + Redis</p>
    </header>
  );
}

export default Cabecalho;
