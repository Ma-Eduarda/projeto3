import { useEffect, useState } from 'react';
import Cabecalho from './components/Cabecalho.jsx';
import CartoesStatus from './components/CartoesStatus.jsx';
import Servicos from './components/Servicos.jsx';
import Cardapio from './components/Cardapio.jsx';
import ListaPedidos from './components/ListaPedidos.jsx';
import { pratos } from './data/pratos.js';
import { enviarPedido, limparPedidos, listarPedidos, obterStatus } from './services/pedidos.js';

function App() {
  const [status, setStatus] = useState({ naFila: 0, noBanco: 0, cacheAtivo: false });
  const [servicos, setServicos] = useState(null);
  const [pedidos, setPedidos] = useState([]);
  const [origem, setOrigem] = useState('banco');
  const [erro, setErro] = useState('');

  async function atualizarTela() {
    const [resStatus, resLista] = await Promise.allSettled([obterStatus(), listarPedidos()]);
    let mensagem = '';

    if (resStatus.status === 'fulfilled') {
      setStatus(resStatus.value);
      setServicos(resStatus.value.servicos);
    } else {
      setServicos(null);
      mensagem = 'Não consegui falar com a API (backend). Confira se ele está rodando na porta 3000.';
    }

    if (resLista.status === 'fulfilled') {
      setPedidos(resLista.value.pedidos);
      setOrigem(resLista.value.origem);
    } else if (!mensagem) {
      mensagem = 'A API está no ar, mas não conseguiu ler os pedidos. Veja o status dos serviços abaixo.';
    }

    setErro(mensagem);
  }

  // atualiza a tela a cada 1 segundo para dar para ver a fila esvaziando
  useEffect(() => {
    atualizarTela();
    const intervalo = setInterval(atualizarTela, 1000);
    return () => clearInterval(intervalo);
  }, []);

  function fazerPedido(prato, mesa) {
    enviarPedido({ prato: prato.nome, mesa }).catch(() => setErro('Erro ao enviar o pedido'));
  }

  async function limparLista() {
    if (!window.confirm('Apagar todos os pedidos já gravados no banco?')) return;
    try {
      await limparPedidos();
      atualizarTela();
    } catch {
      setErro('Erro ao limpar os pedidos');
    }
  }

  function horarioDePico() {
    for (let i = 0; i < 10; i++) {
      const prato = pratos[Math.floor(Math.random() * pratos.length)];
      const mesa = 1 + Math.floor(Math.random() * 10);
      fazerPedido(prato, mesa);
    }
  }

  return (
    <>
      <Cabecalho />
      <main className="conteudo">
        {erro && <div className="erro">{erro}</div>}
        <CartoesStatus status={status} />
        <Servicos servicos={servicos} />
        <Cardapio aoPedir={fazerPedido} aoHorarioDePico={horarioDePico} />
        <ListaPedidos pedidos={pedidos} origem={origem} aoLimpar={limparLista} />
      </main>
    </>
  );
}

export default App;
