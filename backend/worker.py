from dotenv import load_dotenv

load_dotenv()  # lê o backend/.env quando rodando fora do Docker

from config.fila import consumir_fila  # noqa: E402
from services.pedidos import NOME_FILA, processar_requisicao  # noqa: E402

if __name__ == '__main__':
    print('Cozinha (worker) aguardando pedidos na fila...', flush=True)
    consumir_fila(NOME_FILA, processar_requisicao)
