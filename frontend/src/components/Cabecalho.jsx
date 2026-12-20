function Cabecalho() {
  return (
    <header className="topo">
      <div className="topo-interior">
        <a className="marca" href="#inicio" aria-label="Restaurante, início">
          <span className="marca-simbolo" aria-hidden="true">R</span>
          <span>Restaurante <em>Cluster</em></span>
        </a>
        <a className="link-menu" href="#cardapio">Cardápio <span aria-hidden="true">↓</span></a>
      </div>
    </header>
  );
}

export default Cabecalho;
