from dotenv import load_dotenv

load_dotenv()  

from config.fila import consumir_fila  
from services.pedidos import FILA, processar_requisicao  

if __name__ == '__main__':
    print('Cozinha aguardando pedidos na fila...', flush=True)
    consumir_fila(FILA, processar_requisicao)
