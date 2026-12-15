from flask import Blueprint, jsonify, request

from services.pedidos import (
    enviar_para_fila,
    limpar_pedidos,
    listar_pedidos,
    obter_status,
)

rotas = Blueprint('pedidos', __name__)


@rotas.post('/pedidos')
def criar_pedido():
    dados = request.get_json(silent=True) or {}
    prato = dados.get('prato')
    mesa = dados.get('mesa')
    if not prato or not mesa:
        return jsonify({'erro': 'Informe o prato e a mesa'}), 400
    try:
        requisicao = enviar_para_fila(prato, mesa)
        # 202 = recebi, a cozinha vai preparar
        return jsonify({'mensagem': 'Pedido enviado para a fila da cozinha', 'requisicao': requisicao}), 202
    except Exception as erro:
        print(f'Erro ao enviar para a fila: {erro}', flush=True)
        return jsonify({'erro': 'Erro ao enviar para a fila'}), 500


@rotas.get('/pedidos')
def listar():
    try:
        return jsonify(listar_pedidos())
    except Exception as erro:
        print(f'Erro ao listar pedidos: {erro}', flush=True)
        return jsonify({'erro': 'Erro ao listar pedidos'}), 500


@rotas.delete('/pedidos')
def limpar():
    try:
        removidos = limpar_pedidos()
        return jsonify({'mensagem': 'Pedidos apagados', 'removidos': removidos})
    except Exception as erro:
        print(f'Erro ao limpar pedidos: {erro}', flush=True)
        return jsonify({'erro': 'Erro ao limpar pedidos'}), 500


@rotas.get('/status')
def status():
    return jsonify(obter_status())
