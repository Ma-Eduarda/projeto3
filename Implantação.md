# Implantação da Cantina da Fila no Docker Swarm

Este roteiro contém os arquivos e comandos para implantar a aplicação no cluster do laboratório.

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

## 2. Criar a pasta

Na máquina Manager do cluster:

```bash
mkdir -p cantina
cd cantina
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
PG_USUARIO=laced
PG_SENHA=SENHA_DO_POSTGRES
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
    ports:
      - "3000:3000"
    networks:
      - cantina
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
      - cantina
    deploy:
      replicas: 1
      restart_policy:
        condition: on-failure

  frontend:
    image: ${DOCKERHUB_USUARIO}/projeto3-frontend:${VERSAO}
    environment:
      API_URL: http://cantina_backend:3000
    ports:
      - "8080:80"
    networks:
      - cantina
    deploy:
      replicas: 1
      restart_policy:
        condition: on-failure

networks:
  cantina:
    driver: overlay
```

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

Agora execute o deploy:

```bash
docker stack deploy --with-registry-auth -c docker-stack.yml cantina
```

O Swarm utilizará as imagens publicadas no Docker Hub e fará o download nos nós que precisarem delas.

Não é necessário executar `docker pull` separadamente.

## 8. Verificar os serviços

Listar os serviços:

```bash
docker stack services cantina
```

Verificar em quais nós estão executando:

```bash
docker stack ps cantina
```

Consultar os logs:

```bash
docker service logs -f cantina_backend
```

```bash
docker service logs -f cantina_worker
```

```bash
docker service logs -f cantina_frontend
```

## 9. Acessar a aplicação

No navegador:

```text
http://IP_DO_MANAGER:8080
```

Testar a API:

```text
http://IP_DO_MANAGER:3000/api/saude
```

Resposta esperada:

```json
{"ok":true}
```

## 10. Remover a aplicação

Para remover os serviços do cluster:

```bash
docker stack rm cantina
```

## Observações

- PostgreSQL, Redis e RabbitMQ são servidores externos disponibilizados pelo laboratório.
- O banco `restaurante` precisa estar criado e com as tabelas inicializadas.
- Os nós do cluster precisam ter acesso à rede dos servidores externos.
- O comando `docker stack deploy` deve ser executado no Manager.
- O arquivo `.env` contém credenciais e não deve ser publicado no GitHub.
- O Swarm utiliza a rede Overlay para permitir a comunicação entre os serviços.
