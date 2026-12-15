function formatarHora(data) {
  return new Date(data).toLocaleTimeString('pt-BR');
}

function ListaPedidos({ pedidos, origem }) {
  return (
    <section>
      <h2>
        Pedidos prontos <span className="selo">lido do {origem}</span>
      </h2>
      {pedidos.length === 0 && <p>Nenhum pedido pronto ainda. Faça um pedido!</p>}
      <ul className="lista">
        {pedidos.map((pedido) => (
          <li key={pedido.id}>
            <span>
              {pedido.prato} — mesa {pedido.mesa}
            </span>
            <span className="hora">{formatarHora(pedido.criado_em)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ListaPedidos;
