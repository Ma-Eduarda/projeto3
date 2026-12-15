import json
import os
import time
import uuid
from datetime import datetime, timezone

from config.banco import consultar, executar
from config.cache import cache
from config.fila import contar_mensagens_na_fila, publicar_mensagem

NOME_FILA = 'fila_pedidos'
CHAVE_LISTA = 'pedidos:lista'


def enviar_para_fila(prato, mesa):
    """API: só coloca o pedido na fila da cozinha (não grava no banco)."""
    requisicao = {
        'id': str(uuid.uuid4()),
        'prato': prato,
        'mesa': mesa,
        'recebida_em': datetime.now(timezone.utc).isoformat(),
    }
    publicar_mensagem(NOME_FILA, requisicao)
    return requisicao


def processar_requisicao(requisicao):
    """Worker ('cozinha'): prepara, grava no Postgres e limpa o cache do Redis."""
    time.sleep((int(os.environ.get('ATRASO_MS') or 1000)) / 1000)  # simula o tempo de preparo
    executar(
        'INSERT INTO pedidos (prato, mesa) VALUES (%s, %s)',
        (requisicao['prato'], requisicao['mesa']),
    )
    cache.delete(CHAVE_LISTA)
    print(f"Pedido pronto: {requisicao['prato']} (mesa {requisicao['mesa']})", flush=True)


def listar_pedidos():
    """API: lê do Redis; se não tiver, lê do Postgres e guarda no Redis por 60 segundos."""
    guardado = cache.get(CHAVE_LISTA)
    if guardado:
        return {'origem': 'redis', 'pedidos': json.loads(guardado)}

    linhas = consultar('SELECT * FROM pedidos ORDER BY id DESC LIMIT 20')
    pedidos = [{**linha, 'criado_em': linha['criado_em'].isoformat()} for linha in linhas]
    cache.set(CHAVE_LISTA, json.dumps(pedidos), ex=60)
    return {'origem': 'banco', 'pedidos': pedidos}


def limpar_pedidos():
    """Apaga todos os pedidos já gravados e o cache (não mexe nos pedidos que ainda estão na fila)."""
    removidos = executar('DELETE FROM pedidos')
    cache.delete(CHAVE_LISTA)
    return removidos


def _tentar(funcao):
    try:
        return True, funcao()
    except Exception:
        return False, None


def obter_status():
    """Mostra o que está no ar: ajuda a achar o problema quando algum serviço do cluster está fora."""
    fila_ok, na_fila = _tentar(lambda: contar_mensagens_na_fila(NOME_FILA))
    banco_ok, no_banco = _tentar(lambda: consultar('SELECT COUNT(*)::int AS total FROM pedidos')[0]['total'])
    cache_ok, cache_ativo = _tentar(lambda: cache.exists(CHAVE_LISTA) == 1)

    return {
        'naFila': na_fila if fila_ok else 0,
        'noBanco': no_banco if banco_ok else 0,
        'cacheAtivo': cache_ativo if cache_ok else False,
        'servicos': {'rabbitmq': fila_ok, 'postgres': banco_ok, 'redis': cache_ok},
    }
