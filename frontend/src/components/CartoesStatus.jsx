function CartoesStatus({ status }) {
  return (
    <section className="cartoes">
      <div className="cartao">
        <strong>{status.naFila}</strong>
        <small>na fila da cozinha (RabbitMQ)</small>
      </div>
      <div className="cartao">
        <strong>{status.noBanco}</strong>
        <small>pedidos prontos (Postgres)</small>
      </div>
      <div className="cartao">
        <strong>{status.cacheAtivo ? 'ativo' : 'vazio'}</strong>
        <small>cache da lista (Redis)</small>
      </div>
    </section>
  );
}

export default CartoesStatus;
