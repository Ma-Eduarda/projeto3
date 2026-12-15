function formatarHora(data) {
  return new Date(data).toLocaleTimeString('pt-BR');
}

function ListaPedidos({ pedidos, origem, aoLimpar }) {
  return (
    <section>
      <h2 className="titulo-lista">
        <span>
          Pedidos prontos <span className="selo">lido do {origem}</span>
        </span>
        <button className="botao limpar" onClick={aoLimpar}>
          Limpar pedidos
        </button>
      </h2>
      <p className="nota">Mostra só os 20 últimos. 'Limpar' apaga todos do banco.</p>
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
