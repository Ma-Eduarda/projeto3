# Implantação da Cantina da Fila no Docker Swarm

Este roteiro apresenta os arquivos e comandos necessários para implantar a aplicação no cluster Docker Swarm do laboratório.

## 1. Dados do laboratório

| Serviço | IP | Porta |
|---|---|---:|
| PostgreSQL | `10.10.136.16` | `5432` |
| Redis | `10.10.136.21` | `6379` |
| RabbitMQ | `10.10.136.21` | `5672`* |

**PostgreSQL**
- Usuário: `laced`
- Banco: `restaurante`

**Docker Hub**
- Usuário: `mdudaa`
- Backend: `mdudaa/projeto3-backend:1.0`
- Frontend: `mdudaa/projeto3-frontend:1.0`

*Confirmar a porta e as credenciais do RabbitMQ com o laboratório.*

## 2. Criar a pasta de implantação

Na máquina Manager do cluster:

```bash
mkdir -p restaurante
cd restaurante
```

Estrutura dos arquivos:

```text
restaurante/
├── .env
└── docker-stack.yml
```

## 3. Criar o arquivo .env

```bash
nano .env
```

Conteúdo:

```env
DOCKERHUB_USUARIO=mdudaa
VERSAO=1.0

PG_HOST=10.10.136.16
PG_PORTA=5432
PG_USUARIO=postgres
PG_SENHA=123456
PG_BANCO=restaurante

REDIS_HOST=10.10.136.21
REDIS_PORTA=6379
REDIS_SENHA=

RABBIT_URL=amqp://USUARIO:SENHA@10.10.136.21:5672/

ATRASO_MS=1000
```

Substitua `SENHA_DO_POSTGRES`, `USUARIO` e `SENHA` do RabbitMQ pelas credenciais fornecidas pelo laboratório.

Se o Redis não exigir senha, mantenha `REDIS_SENHA` vazio.

## 4. Criar o arquivo docker-stack.yml

```bash
nano docker-stack.yml
```

Conteúdo:

```yaml
version: "3.8"

services:
  backend:
    image: ${DOCKERHUB_USUARIO}/projeto3-backend:${VERSAO}
    environment:
      PG_HOST: ${PG_HOST}
      PG_PORTA: ${PG_PORTA}
      PG_USUARIO: ${PG_USUARIO}
      PG_SENHA: ${PG_SENHA}
      PG_BANCO: ${PG_BANCO}
      REDIS_HOST: ${REDIS_HOST}
      REDIS_PORTA: ${REDIS_PORTA}
      REDIS_SENHA: ${REDIS_SENHA}
      RABBIT_URL: ${RABBIT_URL}
      ATRASO_MS: ${ATRASO_MS}
      PORTA: "3000"
    networks:
      restaurante:
        aliases:
          - backend
    deploy:
      replicas: 1
      restart_policy:
        condition: on-failure

  worker:
    image: ${DOCKERHUB_USUARIO}/projeto3-backend:${VERSAO}
    command: python worker.py
    environment:
      PG_HOST: ${PG_HOST}
      PG_PORTA: ${PG_PORTA}
      PG_USUARIO: ${PG_USUARIO}
      PG_SENHA: ${PG_SENHA}
      PG_BANCO: ${PG_BANCO}
      REDIS_HOST: ${REDIS_HOST}
      REDIS_PORTA: ${REDIS_PORTA}
      REDIS_SENHA: ${REDIS_SENHA}
      RABBIT_URL: ${RABBIT_URL}
      ATRASO_MS: ${ATRASO_MS}
    networks:
      - restaurante
    deploy:
      replicas: 1
      restart_policy:
        condition: on-failure

  frontend:
    image: ${DOCKERHUB_USUARIO}/projeto3-frontend:${VERSAO}
    environment:
      API_URL: "http://backend:3000"
    ports:
      - "3008:80"
    networks:
      - restaurante
    deploy:
      replicas: 1
      restart_policy:
        condition: on-failure

networks:
  restaurante:
    driver: overlay
```

### Como funciona a comunicação

- O frontend fica disponível externamente na porta `3008`.
- O Nginx do frontend encaminha as requisições `/api` para `http://backend:3000`.
- O alias `backend` permite encontrar o backend pela rede Overlay.
- O backend não precisa publicar a porta `3000` no host.
- O worker conecta-se ao RabbitMQ, Redis e PostgreSQL pelos endereços externos do laboratório.

## 5. Verificar o Docker Swarm

```bash
docker --version
docker info
docker node ls
```

O comando `docker node ls` deve ser executado no Manager. Verifique se os nós do cluster estão disponíveis.

## 6. Carregar as variáveis do .env

O Docker Stack não carrega automaticamente o arquivo `.env`. Execute:

```bash
chmod 600 .env
set -a
source .env
set +a
```

Validar a configuração:

```bash
docker stack config -c docker-stack.yml
```

## 7. Implantar a aplicação

Se as imagens forem privadas, faça login no Docker Hub:

```bash
docker login
```

Execute no Manager:

```bash
docker stack deploy --with-registry-auth -c docker-stack.yml restaurante
```

O Swarm utilizará as imagens publicadas no Docker Hub e fará o download nos nós que precisarem delas. Não é necessário executar `docker pull` separadamente.

## 8. Verificar os serviços

Listar os serviços:

```bash
docker stack services restaurante
```

Verificar em quais nós estão executando:

```bash
docker stack ps restaurante
```

Consultar os logs do backend:

```bash
docker service logs -f restaurante_backend
```

Consultar os logs do worker:

```bash
docker service logs -f restaurante_worker
```

Consultar os logs do frontend:

```bash
docker service logs -f restaurante_frontend
```

## 9. Acessar e testar a aplicação

No navegador:

```text
http://IP_DO_MANAGER:3008
```

Testar a API através do frontend:

```text
http://IP_DO_MANAGER:3008/api/saude
```

Resposta esperada:

```json
{"ok":true}
```

Esse teste verifica a comunicação entre o frontend e o backend pela rede interna.

Depois, faça um pedido pela interface e confira os logs do worker e o registro no PostgreSQL.

## 10. Remover a aplicação

Para remover os serviços do cluster:

```bash
docker stack rm restaurante
```

## Observações importantes

- PostgreSQL, Redis e RabbitMQ são servidores externos disponibilizados pelo laboratório.
- O banco `restaurante` precisa estar criado e com as tabelas inicializadas.
- Os nós do cluster precisam ter acesso à rede dos servidores externos.
- O comando `docker stack deploy` deve ser executado no Manager.
- O arquivo `.env` contém credenciais e não deve ser publicado no GitHub.
- O Swarm utiliza a rede Overlay para permitir a comunicação entre os serviços.
- Não utilize o `docker-compose.hub.yml` junto com este arquivo para implantar a mesma aplicação no cluster.
- A imagem do frontend precisa ter o Nginx configurado para encaminhar `/api` usando `API_URL`.
- O comando `python worker.py` precisa corresponder ao caminho real do worker dentro da imagem do backend.
