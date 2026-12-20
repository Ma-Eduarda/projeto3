const servicosMostrados = [
  ['PostgreSQL', 'postgres'],
  ['Redis', 'redis'],
  ['RabbitMQ', 'rabbitmq'],
];

function Servicos({ servicos }) {
  if (!servicos) return null;
  return (
    <section className="servicos">
      {servicosMostrados.map(([nome, chave]) => (
        <span key={chave} className={'servico ' + (servicos[chave] ? 'on' : 'off')}>
          {nome}: {servicos[chave] ? 'conectado' : 'sem conexão'}
        </span>
      ))}
    </section>
  );
}

export default Servicos;
