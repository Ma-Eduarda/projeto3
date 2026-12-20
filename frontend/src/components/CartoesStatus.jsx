function CartoesStatus({ status, servicos }) {
  const indicadores = [
    { numero: status.naFila, titulo: 'Pedidos na fila', servico: 'RabbitMQ', chave: 'rabbitmq' },
    { numero: status.noBanco, titulo: 'Pedidos prontos', servico: 'PostgreSQL', chave: 'postgres' },
    { numero: status.cacheAtivo ? 'Ativo' : 'Vazio', titulo: 'Cache da lista', servico: 'Redis', chave: 'redis' },
  ];

  return (
    <section className="cartoes" aria-label="Resumo dos pedidos">
      {indicadores.map(({ numero, titulo, servico, chave }) => (
        <article className="cartao" key={titulo}>
          <div className="cartao-conteudo">
            <div className="cartao-resumo">
              <strong>{numero}</strong>
              <span className="cartao-titulo">{titulo}</span>
            </div>
            <small className={'conexao ' + (servicos ? (servicos[chave] ? 'conexao-on' : 'conexao-off') : 'conexao-pendente')}>
              {servico}: {servicos ? (servicos[chave] ? 'conectado' : 'sem conexão') : 'verificando...'}
            </small>
          </div>
        </article>
      ))}
    </section>
  );
}

export default CartoesStatus;
