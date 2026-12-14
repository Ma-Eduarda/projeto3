import { randomUUID } from 'node:crypto';
import { banco } from '../config/banco.js';
import { cache } from '../config/cache.js';
import { publicarMensagem, contarMensagensNaFila } from '../config/fila.js';

export const NOME_FILA = 'fila_pedidos';
export const CHAVE_LISTA = 'pedidos:lista';

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

// API: só coloca o pedido na fila da cozinha (não grava no banco)
export async function enviarParaFila({ prato, mesa }) {
  const requisicao = {
    id: randomUUID(),
    prato,
    mesa,
    recebidaEm: new Date().toISOString(),
  };
  await publicarMensagem(NOME_FILA, requisicao);
  return requisicao;
}

// Worker ("cozinha"): tira da fila, prepara, grava no Postgres e limpa o cache do Redis
export async function processarRequisicao(requisicao) {
  await esperar(Number(process.env.ATRASO_MS) || 1000); // simula o tempo de preparo
  await banco.query('INSERT INTO pedidos (prato, mesa) VALUES ($1, $2)', [
    requisicao.prato,
    requisicao.mesa,
  ]);
  await cache.del(CHAVE_LISTA);
  console.log(`Pedido pronto: ${requisicao.prato} (mesa ${requisicao.mesa})`);
}

// API: lê do Redis; se não tiver, lê do Postgres e guarda no Redis
export async function listarPedidos() {
  const guardado = await cache.get(CHAVE_LISTA);
  if (guardado) {
    return { origem: 'redis', pedidos: JSON.parse(guardado) };
  }
  const resultado = await banco.query('SELECT * FROM pedidos ORDER BY id DESC LIMIT 20');
  await cache.set(CHAVE_LISTA, JSON.stringify(resultado.rows), 'EX', 60);
  return { origem: 'banco', pedidos: resultado.rows };
}

function comTempoLimite(promessa, ms = 4000) {
  return Promise.race([
    promessa,
    new Promise((_, rejeitar) => setTimeout(() => rejeitar(new Error('tempo esgotado')), ms)),
  ]);
}

async function tentar(funcao) {
  try {
    return { ok: true, valor: await comTempoLimite(funcao()) };
  } catch {
    return { ok: false };
  }
}

// Mostra o que está no ar: ajuda a achar o problema quando algum serviço do cluster está fora
export async function obterStatus() {
  const fila = await tentar(() => contarMensagensNaFila(NOME_FILA));
  const total = await tentar(() => banco.query('SELECT COUNT(*)::int AS total FROM pedidos'));
  const cacheInfo = await tentar(async () => (await cache.exists(CHAVE_LISTA)) === 1);

  return {
    naFila: fila.ok ? fila.valor : 0,
    noBanco: total.ok ? total.valor.rows[0].total : 0,
    cacheAtivo: cacheInfo.ok ? cacheInfo.valor : false,
    servicos: { rabbitmq: fila.ok, postgres: total.ok, redis: cacheInfo.ok },
  };
}
