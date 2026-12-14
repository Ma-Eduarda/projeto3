# Cantina da Fila - Projeto 3 (Postgres + Redis + RabbitMQ)

Aplicação de restaurante para demonstrar **filas de requisição**.

## Estrutura (duas aplicações separadas)
```
backend/     API + worker (Node, Express)
  src/config/    conexões: banco.js, cache.js, fila.js
  src/routes/    pedidos.js
  src/services/  pedidos.js
  src/server.js  API (porta 3000)
  src/worker.js  cozinha (consome a fila)
  sql/init.sql   cria a tabela pedidos
frontend/    Vite + React
  src/App.jsx, components/, services/, data/pratos.js (fotos do cardápio)
k8s/         exemplo caso o cluster seja Kubernetes
docker-compose.yml   sobe tudo
```

## Como funciona
1. O cliente clica em **Pedir** no front.
2. A API (`POST /api/pedidos`) **não grava no banco**: só coloca o pedido na fila do **RabbitMQ** e responde 202.
3. A **cozinha** (worker) pega um pedido por vez, "prepara" (espera `ATRASO_MS`), grava no **Postgres** e limpa o cache.
4. A lista de pedidos prontos (`GET /api/pedidos`) é lida do **Redis**; se o cache estiver vazio, lê do Postgres e guarda no Redis.
5. `GET /api/status` mostra a fila, o total no banco, o cache e se cada serviço está conectado (o front mostra isso na tela).

---

## 1) Testar no seu computador

### Jeito fácil (tudo em Docker)
```
docker compose up -d --build
```
Espere ~30 segundos e abra **http://localhost:8080**.
Para conferir a API: http://localhost:3000/api/saude deve responder `{"ok":true}`.

### Jeito de desenvolvimento (cada parte separada)
```
docker compose up -d postgres redis rabbitmq

# terminal 1 - backend
cd backend
cp .env.example .env
npm install
npm start

# terminal 2 - cozinha (worker)
cd backend
npm run worker

# terminal 3 - frontend
cd frontend
npm install
npm start          # abre em http://localhost:5173
```
O front encaminha `/api` para `http://127.0.0.1:3000`. Se o backend estiver em outro endereço:
`API_URL=http://IP:3000 npm start` (no Windows PowerShell: `$env:API_URL="http://IP:3000"; npm start`).

### Roteiro de teste
1. Clique em **Pedir**: o pedido aparece em "Pedidos prontos" depois de ~1 segundo.
2. Clique em **Horário de pico (10 pedidos)**: "na fila da cozinha" sobe até 10 e desce de 1 em 1 enquanto "pedidos prontos" sobe.
3. A lista mostra "lido do banco" logo depois de uma gravação e "lido do redis" nas leituras seguintes.
4. Pare a cozinha (`docker compose stop worker`), faça pedidos e veja a fila acumular. Ligue de novo (`docker compose start worker`) e tudo é processado.
5. Derrube o Postgres (`docker compose stop postgres`): o front mostra "Postgres: sem conexão" e os pedidos continuam entrando na fila. Ao religar, eles são gravados.
6. Painel do RabbitMQ: http://localhost:15672 (usuário `guest`, senha `guest`).

### Se a tela disser que não consegue falar com a API
1. Abra http://localhost:3000/api/saude. Se não responder, o backend não está rodando (`docker compose logs backend` ou o terminal do `npm start`).
2. Se estiver rodando o front com `npm start`, o backend precisa estar na porta 3000 (ou use `API_URL`).
3. Se a API responde mas a tela mostra algum serviço "sem conexão", o problema é naquele serviço (Postgres, Redis ou RabbitMQ).

---

## 2) Configurar no cluster do laboratório

A aplicação só precisa saber **onde estão** o Postgres, o Redis e o RabbitMQ.

### O que pedir para quem montou o cluster
| Item | Valor |
|---|---|
| IP e porta do Postgres, usuário, senha | |
| IP e porta do Redis (e senha, se tiver) | |
| IP e porta do RabbitMQ, usuário, senha | |
| Posso rodar de fora do cluster (do meu PC) ou tem que ser dentro? | |
| Se for dentro: como faço o deploy (Docker, kubectl...)? | |

### Passo 1: criar a tabela no Postgres do cluster
```
psql -h IP_DO_POSTGRES -U USUARIO -d restaurante -f backend/sql/init.sql
```
(crie o banco `restaurante` antes, se não existir)

### Passo 2: preencher `backend/.env`
```
PG_HOST=IP_DO_POSTGRES
PG_PORTA=5432
PG_USUARIO=...
PG_SENHA=...
PG_BANCO=restaurante
REDIS_HOST=IP_DO_REDIS
REDIS_PORTA=6379
RABBIT_URL=amqp://USUARIO:SENHA@IP_DO_RABBITMQ:5672
```

### Passo 3: rodar

**Opção A (a mais simples): do seu PC, conectando nas máquinas do cluster**
Mesmos comandos do "jeito de desenvolvimento" acima (sem o `docker compose`). A tela mostra
quais serviços estão conectados, o que ajuda a achar problema de IP, porta ou senha.

**Opção B: dentro do cluster com Docker**
```
docker build -t projeto3-backend ./backend
docker build -t projeto3-frontend ./frontend
# levar as imagens num pendrive:
docker save -o projeto3.tar projeto3-backend projeto3-frontend
# na máquina do laboratório:
docker load -i projeto3.tar
docker network create projeto3
docker run -d --name backend  --network projeto3 -p 3000:3000 --env-file backend/.env projeto3-backend
docker run -d --name worker   --network projeto3 --env-file backend/.env projeto3-backend npm run worker
docker run -d --name frontend --network projeto3 -p 8080:80 -e API_URL=http://backend:3000 projeto3-frontend
```
Abrir `http://IP_DA_MAQUINA:8080`.

**Opção C: se o cluster for Kubernetes** (tem "mestre" e "nós")
Editar `k8s/projeto3.yaml` com os IPs e rodar `kubectl apply -f k8s/projeto3.yaml`.
As imagens precisam existir nos nós (ou num registry que o cluster acesse).
Acesso: `http://IP_DO_NO:30080`.

### Se o cluster não ficar pronto
Mostre a aplicação funcionando com `docker compose up -d --build` e explique o fluxo
(API → fila → cozinha → banco + cache). A sua parte fica demonstrada.
