// Em desenvolvimento e no Docker, /api é encaminhado para o backend (Vite ou nginx).
// Para chamar a API direto, crie frontend/.env com VITE_API_URL=http://IP:3000/api
const BASE = import.meta.env.VITE_API_URL || '/api';

export async function enviarPedido({ prato, mesa }) {
  const resposta = await fetch(`${BASE}/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prato, mesa }),
  });
  if (!resposta.ok) throw new Error('Erro ao enviar pedido');
  return resposta.json();
}

export async function listarPedidos() {
  const resposta = await fetch(`${BASE}/pedidos`);
  if (!resposta.ok) throw new Error('Erro ao listar pedidos');
  return resposta.json();
}

export async function obterStatus() {
  const resposta = await fetch(`${BASE}/status`);
  if (!resposta.ok) throw new Error('Erro ao obter status');
  return resposta.json();
}

export async function limparPedidos() {
  const resposta = await fetch(`${BASE}/pedidos`, { method: 'DELETE' });
  if (!resposta.ok) throw new Error('Erro ao limpar pedidos');
  return resposta.json();
}
