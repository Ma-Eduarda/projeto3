# Restaurante Fila de Pedidos

Aplicação de restaurante feita para demonstrar **filas de requisição** com **RabbitMQ**, **Redis** e **PostgreSQL**
(Projeto 3). O cliente faz pedidos pelo cardápio, os pedidos entram numa fila e uma "cozinha" (worker) os processa.

> Para rodar o projeto, veja o [COMO_RODAR.md](COMO_RODAR.md).

## Como funciona

```
Navegador (React)
   |  POST /api/pedidos
   v
Backend (API) --> coloca o pedido na FILA (RabbitMQ) --> responde 202 'recebido'
                               |
                               v
                  Worker (cozinha) pega 1 por vez
                               |
               +---------------+---------------+
               v                               v
        grava no Postgres              apaga o cache do Redis

Navegador -- GET /api/pedidos --> API lê do Redis; se vazio, lê do Postgres e guarda no Redis
```

1. O cliente clica em **Pedir**.
2. A API **não grava no banco**: só coloca o pedido na fila e responde `202` (recebido).
3. O **worker** pega um pedido por vez, espera `ATRASO_MS` (simula o preparo), grava no Postgres e apaga o cache.
4. A lista de pedidos prontos é lida do **Redis**; se estiver vazio, vem do Postgres e é guardada no Redis por 60 segundos.
5. A tela atualiza a cada 1 segundo e mostra a fila, o total no banco, o cache e se cada serviço está conectado.

## Tecnologias

| Parte | Tecnologia | Papel |
|---|---|---|
| Frontend | Vite + React | cardápio, fila e lista de pedidos |
| Backend | Python + Flask (gunicorn no Docker) | API e worker |
| Fila | RabbitMQ | guarda as requisições até a cozinha processar |
| Banco | PostgreSQL | guarda os pedidos prontos (permanente) |
| Cache | Redis | guarda a lista de pedidos por 60 segundos |
| Empacotamento | Docker e Docker Compose | roda tudo com um comando |

## Estrutura

```
backend/     API + worker (Python, Flask)
  src/config/    conexões: banco.py, cache.py, fila.py
  src/routes/    pedidos.py (rotas)
  src/services/  pedidos.py (fila, banco e cache)
  src/server.py  API (porta 3000)
  src/worker.py  cozinha (consome a fila)
  requirements.txt  bibliotecas: flask, pika (RabbitMQ), redis, psycopg2 (Postgres), gunicorn
  sql/init.sql   cria a tabela pedidos
frontend/    Vite + React
  src/App.jsx, components/, services/, data/pratos.js (fotos do cardápio)
docker-compose.yml          sobe tudo (aplicação + Postgres + Redis + RabbitMQ), para testar no PC
docker-compose.cluster.yml  sobe só a aplicação (código local), usando os serviços do cluster
docker-compose.hub.yml      sobe só a aplicação a partir das imagens do Docker Hub
scripts/subir-imagens.sh    constrói e envia as imagens para o Docker Hub
DOCKER_HUB.md               como subir as imagens no Docker Hub e o que entregar à equipe do cluster
README.md                   este arquivo
COMO_RODAR.md               como testar e como configurar no cluster
```

## API

| Método | Rota | O que faz |
|---|---|---|
| POST | `/api/pedidos` | coloca o pedido (`prato`, `mesa`) na fila; responde 202 |
| GET | `/api/pedidos` | lista os últimos 20 pedidos (do Redis ou do Postgres) |
| DELETE | `/api/pedidos` | apaga todos os pedidos já gravados no banco e limpa o cache (não mexe na fila) |
| GET | `/api/status` | fila, total no banco, cache e quais serviços estão conectados |
| GET | `/api/saude` | responde `{"ok":true}` se a API está no ar |

## Pontos importantes do código

- **Fila durável e mensagens persistentes** (`backend/src/config/fila.py`): o pedido sobrevive se o RabbitMQ reiniciar.
- **`prefetch_count=1`**: cada worker recebe um pedido por vez. Com vários workers, o RabbitMQ divide o trabalho.
- **`ack` / `nack`**: o pedido só sai da fila depois de gravado. Se o banco cair, ele volta para a fila e nada se perde.
- **Cache com invalidação**: o worker apaga a lista do Redis depois de gravar, e ela expira sozinha em 60 segundos.
- **Configuração por `.env`**: os endereços dos serviços não ficam no código, então ir para o cluster é só trocar os IPs.

## Limitações

- Não há testes automatizados nem login.
- As credenciais de exemplo (`guest`, `postgres`) são só para demonstração.
- Se o worker cair depois de gravar e antes de confirmar (`ack`), o pedido pode ser gravado duas vezes.
- O front consulta a API a cada 1 segundo (polling); WebSocket seria uma melhoria.
