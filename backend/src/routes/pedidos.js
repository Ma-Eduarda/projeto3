import { Router } from 'express';
import { enviarParaFila, listarPedidos, obterStatus } from '../services/pedidos.js';

const rotas = Router();

rotas.post('/pedidos', async (req, res) => {
  const { prato, mesa } = req.body;
  if (!prato || !mesa) {
    return res.status(400).json({ erro: 'Informe o prato e a mesa' });
  }
  try {
    const requisicao = await enviarParaFila({ prato, mesa });
    // 202 = recebi, a cozinha vai preparar
    res.status(202).json({ mensagem: 'Pedido enviado para a fila da cozinha', requisicao });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao enviar para a fila' });
  }
});

rotas.get('/pedidos', async (req, res) => {
  try {
    res.json(await listarPedidos());
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao listar pedidos' });
  }
});

rotas.get('/status', async (req, res) => {
  try {
    res.json(await obterStatus());
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao obter status' });
  }
});

export default rotas;
