# Como rodar

Veja o [README.md](README.md) para entender o que é o projeto e o [DOCKER_HUB.md](DOCKER_HUB.md) para subir as imagens no Docker Hub.

## Requisitos
- Docker e Docker Compose (para o jeito fácil)
- Python 3.11 ou mais novo e Node.js 20 ou mais novo (para rodar sem Docker: Python no backend, Node.js no front)

---

## 1) Testar no seu computador

### Jeito fácil (tudo em Docker)
```
docker compose up -d --build
```
Espere uns 30 segundos e abra **http://localhost:8080**.
Para conferir a API: http://localhost:3000/api/saude deve responder `{"ok":true}`.

### Jeito de desenvolvimento (cada parte separada)
```
docker compose up -d postgres redis rabbitmq

# terminal 1 - backend (API)
cd backend
cp .env.example .env
python3 -m venv venv
source venv/bin/activate      # no Windows: venv\Scripts\activate
pip install -r requirements.txt
python src/server.py

# terminal 2 - cozinha (worker)
cd backend
source venv/bin/activate      # no Windows: venv\Scripts\activate
python src/worker.py

# terminal 3 - frontend
cd frontend
npm install
npm start          # abre em http://localhost:5173
```
O front encaminha `/api` para `http://127.0.0.1:3000`. Se o backend estiver em outro endereço:
`API_URL=http://IP:3000 npm start` (no PowerShell: `$env:API_URL="http://IP:3000"; npm start`).

### Roteiro de teste
1. Clique em **Pedir**: o pedido aparece em 'Pedidos prontos' depois de ~1 segundo.
2. Clique em **Horário de pico (10 pedidos)**: 'na fila da cozinha' sobe até 10 e desce de 1 em 1 enquanto 'pedidos prontos' sobe.
3. A lista mostra 'lido do banco' logo depois de uma gravação e 'lido do redis' nas leituras seguintes.
4. Pare a cozinha (`docker compose stop worker`), faça pedidos e veja a fila acumular. Ligue de novo (`docker compose start worker`) e tudo é processado.
5. Derrube o Postgres (`docker compose stop postgres`): a tela mostra 'Postgres: sem conexão' e os pedidos continuam entrando na fila. Ao religar, eles são gravados.
6. Para ver mais cozinheiros: `docker compose up -d --scale worker=3`.
7. Painel do RabbitMQ: http://localhost:15672 (usuário `guest`, senha `guest`).

### Se a tela disser que não consegue falar com a API
1. Abra http://localhost:3000/api/saude. Se não responder, o backend não está rodando (`docker compose logs backend` ou o terminal do `python src/server.py`).
2. Se estiver rodando o front com `npm start`, o backend precisa estar na porta 3000 (ou use `API_URL`).
3. Se a API responde mas a tela mostra algum serviço 'sem conexão', o problema é naquele serviço (Postgres, Redis ou RabbitMQ).

---

## 2) Testar no cluster do laboratório

A aplicação só precisa saber **onde estão** o Postgres, o Redis e o RabbitMQ do cluster.
Por isso, no laboratório **não se sobe** o Postgres, o Redis e o RabbitMQ do `docker-compose.yml`
(esses três são só para testar no seu PC). Sobe-se apenas o backend, o worker e o front,
apontando o `backend/.env` para as máquinas do cluster.

**Caminho recomendado:** `docker-compose.cluster.yml`, depois de preencher o `backend/.env`.
Se o computador do laboratório não tiver Docker, use a opção sem Docker, com Python e Node.js (Etapa 5, opção B).

### Etapa 0: antes de ir
- Confirme que o projeto funciona no seu PC (seção 1).
- Leve o projeto (zip ou GitHub).
- O `--build` do Docker, o `pip install` e o `npm install` baixam coisas da internet. Se a rede do laboratório for fechada,
  prepare em casa: rode `docker compose -f docker-compose.cluster.yml build` e leve as imagens com
  `docker save -o projeto3.tar projeto3-backend projeto3-frontend` (no laboratório: `docker load -i projeto3.tar`).
  Nesse caso, use `docker compose -f docker-compose.cluster.yml up -d` (sem `--build`).
  Os nomes exatos das imagens aparecem em `docker images` depois do build.

### Etapa 1: pegar os dados do cluster
Pergunte a quem montou o cluster:

| Item | Valor |
|---|---|
| IP e porta do Postgres, usuário, senha | |
| IP e porta do Redis (tem senha?) | |
| IP e porta do RabbitMQ, usuário, senha | |
| Posso rodar de fora do cluster ou tem que ser dentro? | |
| Se for dentro: como faço o deploy? | |

### Etapa 2: testar a rede, antes da aplicação
No computador do laboratório:
```
ping IP_DO_POSTGRES
nc -zv IP_DO_POSTGRES 5432
nc -zv IP_DO_REDIS 6379
nc -zv IP_DO_RABBITMQ 5672
```
Se uma porta não abrir, o problema é de rede ou firewall, não do código. Quem montou o cluster resolve.

### Etapa 3: criar a tabela no Postgres do cluster
O banco `restaurante` precisa existir antes. Depois rode (uma vez só):
```
psql -h IP_DO_POSTGRES -U USUARIO -d restaurante -f backend/sql/init.sql
```

### Etapa 4: preencher o `backend/.env`
Copie `backend/.env.example` para `backend/.env` e troque `localhost` pelos IPs do cluster:
```
PG_HOST=IP_DO_POSTGRES
PG_PORTA=5432
PG_USUARIO=...
PG_SENHA=...
PG_BANCO=restaurante
REDIS_HOST=IP_DO_REDIS
REDIS_PORTA=6379
REDIS_SENHA=            # só preencha se o Redis do cluster tiver senha
RABBIT_URL=amqp://USUARIO:SENHA@IP_DO_RABBITMQ:5672
```
Regras do `.env`:
- Use os **IPs reais**, nunca `localhost` (dentro do Docker, `localhost` é o próprio container).
- Não use aspas nos valores.
- Se mudar o `.env` depois, recrie os containers (veja a Etapa 5).

### Etapa 5: rodar a aplicação apontando para o cluster

**Opção A (recomendada): Docker**
```
docker compose -f docker-compose.cluster.yml up -d --build
```
Abra `http://localhost:8080`. Esse arquivo sobe só o backend, o worker e o front, lendo o `backend/.env`.

Depois de mudar o `.env`:
```
docker compose -f docker-compose.cluster.yml up -d --force-recreate
```

**Opção B: sem Docker, com Python e Node.js (três terminais)**
```
# terminal 1: API (a primeira vez: python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt)
cd backend && source venv/bin/activate && python src/server.py
# terminal 2: cozinha
cd backend && source venv/bin/activate && python src/worker.py
cd frontend && npm install && npm start      # terminal 3: front em http://localhost:5173
```

### Etapa 6: conferir
Os selos **Postgres / Redis / RabbitMQ** na tela mostram o que está conectado.
- Os três 'conectado': siga para a demonstração.
- Algum 'sem conexão': veja o erro com
  `docker compose -f docker-compose.cluster.yml logs backend worker`
  e confira o IP, a porta, o usuário e a senha daquele serviço.
- A tela diz que não fala com a API: abra `http://localhost:3000/api/saude`; se não responder, o backend não subiu.

### Etapa 7: a demonstração
Faça o roteiro de teste da seção 1: um pedido, depois o horário de pico. Se o RabbitMQ do cluster tiver
painel de administração, acompanhe a fila `fila_pedidos` por lá.

### Se tiver que rodar dentro do cluster
Isso depende de como o cluster faz o deploy (Docker em uma máquina, Kubernetes, etc.), e só vale a pena
depois de a etapa 6 funcionar. Pergunte a quem montou o cluster e use os `Dockerfile` de `backend/` e `frontend/`.

### Se o cluster não ficar pronto
Mostre a aplicação funcionando com `docker compose up -d --build` e explique o fluxo
(API -> fila -> cozinha -> banco + cache). A sua parte fica demonstrada.
