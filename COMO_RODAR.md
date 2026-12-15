# Como rodar

Veja o [README.md](README.md) para entender o que é o projeto.

## Requisitos
- Docker e Docker Compose (para o jeito fácil)
- Node.js 20 ou mais novo (para rodar sem Docker)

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
1. Abra http://localhost:3000/api/saude. Se não responder, o backend não está rodando (`docker compose logs backend` ou o terminal do `npm start`).
2. Se estiver rodando o front com `npm start`, o backend precisa estar na porta 3000 (ou use `API_URL`).
3. Se a API responde mas a tela mostra algum serviço 'sem conexão', o problema é naquele serviço (Postgres, Redis ou RabbitMQ).

---

## 2) Testar no cluster do laboratório

A aplicação só precisa saber **onde estão** o Postgres, o Redis e o RabbitMQ do cluster.
Por isso, no laboratório **não se sobe** o Postgres, o Redis e o RabbitMQ do `docker-compose.yml`
(esses três são só para testar no seu PC). Sobe-se apenas o backend, o worker e o front,
apontando o `backend/.env` para as máquinas do cluster.

Vá do mais simples para o mais completo. Assim, se algo falhar, você sabe em que etapa foi.

### Etapa 0: antes de ir
- Confirme que o projeto funciona no seu PC (seção 1).
- Leve o projeto (zip ou GitHub). Confirme se o computador do laboratório tem Node.js ou Docker.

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
Crie o banco `restaurante` (se não existir) e rode:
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

### Etapa 5: rodar a aplicação apontando para o cluster

**Opção A: com Docker (um comando, sem os serviços locais)**
```
docker compose -f docker-compose.cluster.yml up -d --build
```
Abra `http://localhost:8080`. Esse arquivo sobe só o backend, o worker e o front, lendo o `backend/.env`.
No Docker, `localhost` dentro do `.env` não funciona: use os IPs reais das máquinas do cluster.

**Opção B: com Node.js (três terminais)**
```
cd backend && npm install && npm start       # terminal 1: API
cd backend && npm run worker                 # terminal 2: cozinha
cd frontend && npm install && npm start      # terminal 3: front em http://localhost:5173
```

Em qualquer opção, os selos **Postgres / Redis / RabbitMQ** na tela mostram o que está conectado.
Se algum aparecer 'sem conexão', confira o IP, a porta, o usuário e a senha daquele serviço
(veja o erro exato com `docker compose -f docker-compose.cluster.yml logs backend worker`).

### Etapa 6: a demonstração
Faça o roteiro de teste da seção 1: um pedido, depois o horário de pico. Se o RabbitMQ do cluster tiver
painel de administração, acompanhe a fila `fila_pedidos` por lá.

### Se tiver que rodar dentro do cluster
Isso depende de como o cluster faz o deploy (Docker em uma máquina, Kubernetes, etc.), e só vale a pena
depois de a etapa 5 funcionar. Pergunte a quem montou o cluster e use os `Dockerfile` de `backend/` e `frontend/`.

### Se o cluster não ficar pronto
Mostre a aplicação funcionando com `docker compose up -d --build` e explique o fluxo
(API -> fila -> cozinha -> banco + cache). A sua parte fica demonstrada.
