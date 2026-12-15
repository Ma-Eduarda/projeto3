# Como subir as imagens no Docker Hub

O Docker Hub é um site onde se guardam imagens Docker. A equipe do cluster baixa as suas imagens de lá
e cria os containers nas máquinas do cluster, sem precisar do seu código.

Este projeto gera **2 imagens**:

| Imagem | O que tem | Containers que usam |
|---|---|---|
| `SEU_USUARIO/projeto3-backend` | API e worker (mesmo código) | `backend` (API) e `worker` (cozinha, com o comando `python src/worker.py`) |
| `SEU_USUARIO/projeto3-frontend` | front compilado + nginx | `frontend` |

Ou seja, são 2 imagens e 3 containers.

---

## 1) Criar a conta e fazer login

1. Crie uma conta gratuita em https://hub.docker.com (guarde o **nome de usuário**).
2. No terminal:
```
docker login
```
Digite o usuário e a senha (ou use um token de acesso, criado em Account Settings > Security).

## 2) Construir e enviar as imagens

### Jeito fácil: o script
Dentro da pasta do projeto:
```
./scripts/subir-imagens.sh SEU_USUARIO 1.0
```
(no Windows, rode no Git Bash ou use os comandos do jeito manual, abaixo)

### Jeito manual
```
docker buildx build --platform linux/amd64 -t SEU_USUARIO/projeto3-backend:1.0 -t SEU_USUARIO/projeto3-backend:latest --push ./backend
docker buildx build --platform linux/amd64 -t SEU_USUARIO/projeto3-frontend:1.0 -t SEU_USUARIO/projeto3-frontend:latest --push ./frontend
```
- `--platform linux/amd64` faz a imagem funcionar nos servidores comuns (Intel/AMD), mesmo que o seu computador seja um Mac com chip M1/M2/M3.
- `--push` já envia para o Docker Hub depois de construir.
- A primeira vez demora alguns minutos (baixa e compila tudo).

### Se o `buildx` não funcionar no seu computador
Use o jeito clássico (só funciona direito se o seu computador for Intel/AMD):
```
docker build -t SEU_USUARIO/projeto3-backend:1.0 ./backend
docker build -t SEU_USUARIO/projeto3-frontend:1.0 ./frontend
docker push SEU_USUARIO/projeto3-backend:1.0
docker push SEU_USUARIO/projeto3-frontend:1.0
```

## 3) Deixar os repositórios públicos
No site do Docker Hub: abra cada repositório > **Settings** > **Visibility** > **Public**.
Assim o cluster baixa sem precisar de login. (Repositório privado também funciona, mas aí a máquina do cluster
precisa fazer `docker login` antes.)

## 4) Conferir se subiu
- No site, em https://hub.docker.com/u/SEU_USUARIO, devem aparecer `projeto3-backend` e `projeto3-frontend`, com as tags `1.0` e `latest`.
- Teste baixando como se fosse o cluster:
```
docker pull SEU_USUARIO/projeto3-backend:1.0
docker pull SEU_USUARIO/projeto3-frontend:1.0
```

## 5) O que entregar para a equipe do cluster

Passe estas informações:

**Imagens**
```
SEU_USUARIO/projeto3-backend:1.0
SEU_USUARIO/projeto3-frontend:1.0
```

**Os 3 containers**

| Container | Imagem | Comando | Porta |
|---|---|---|---|
| backend | projeto3-backend | (padrão: gunicorn, porta 3000) | 3000 |
| worker | projeto3-backend | `python src/worker.py` | nenhuma |
| frontend | projeto3-frontend | (padrão) | 80 |

**Variáveis de ambiente do backend e do worker** (as imagens não levam o `.env`)

| Variável | O que é |
|---|---|
| PG_HOST, PG_PORTA, PG_USUARIO, PG_SENHA, PG_BANCO | Postgres do cluster (banco `restaurante`) |
| REDIS_HOST, REDIS_PORTA | Redis do cluster |
| REDIS_SENHA | senha do Redis (opcional) |
| RABBIT_URL | ex.: `amqp://usuario:senha@IP:5672` |
| ATRASO_MS | tempo de preparo em ms (opcional, padrão 1000) |

**Variável do frontend**
- `API_URL`: endereço do backend, visto de dentro do container do front (padrão `http://backend:3000`).
  Se o front e o backend ficarem em máquinas diferentes, tem que ser o endereço real do backend (por exemplo `http://IP:3000`).

**Antes de subir:** criar a tabela no Postgres do cluster (uma vez só), com o conteúdo de `backend/sql/init.sql`.

## 6) Como a equipe do cluster roda (exemplos)

### Com Docker comum, em uma máquina
```
docker network create projeto3

docker run -d --name backend --network projeto3 -p 3000:3000 \
  -e PG_HOST=IP -e PG_PORTA=5432 -e PG_USUARIO=usuario -e PG_SENHA=senha -e PG_BANCO=restaurante \
  -e REDIS_HOST=IP -e REDIS_PORTA=6379 \
  -e RABBIT_URL=amqp://usuario:senha@IP:5672 \
  SEU_USUARIO/projeto3-backend:1.0

docker run -d --name worker --network projeto3 \
  -e PG_HOST=IP -e PG_PORTA=5432 -e PG_USUARIO=usuario -e PG_SENHA=senha -e PG_BANCO=restaurante \
  -e REDIS_HOST=IP -e REDIS_PORTA=6379 \
  -e RABBIT_URL=amqp://usuario:senha@IP:5672 \
  SEU_USUARIO/projeto3-backend:1.0 python src/worker.py

docker run -d --name frontend --network projeto3 -p 8080:80 \
  -e API_URL=http://backend:3000 \
  SEU_USUARIO/projeto3-frontend:1.0
```
Abrir `http://IP_DA_MAQUINA:8080`.

### Com o docker-compose.hub.yml (mais simples)
1. Copie `docker-compose.hub.yml` e `.env.hub.example` para uma pasta.
2. Renomeie `.env.hub.example` para `.env` e preencha (usuário do Docker Hub, versão e os dados do cluster).
3. Rode:
```
docker compose -f docker-compose.hub.yml up -d
```

### Se o cluster for Docker Swarm ou Kubernetes
O comando de criar os containers é diferente, mas as informações a passar são as mesmas
(imagens, comando do worker, portas e variáveis). Pergunte à equipe do cluster qual dos dois é.

## 7) Subir uma versão nova
Mudou o código? Rode o script de novo com outra versão (ex.: `./scripts/subir-imagens.sh SEU_USUARIO 1.1`)
e avise a equipe para baixar a `1.1`. Se eles usam `latest`, basta `docker pull` de novo e recriar os containers.

## 8) Erros comuns

| Erro | Causa e solução |
|---|---|
| `denied: requested access to the resource is denied` | não fez `docker login`, ou o nome da imagem não começa com o seu usuário do Docker Hub |
| `exec format error` ao rodar no cluster | a imagem foi construída para outro tipo de processador; reconstrua com `--platform linux/amd64` |
| `pull access denied` / `repository does not exist` no cluster | o repositório está privado (deixe público) ou o nome/tag está errado |
| front abre, mas diz que não fala com a API | `API_URL` errado no container do front, ou o backend não está rodando |
| algum selo 'sem conexão' na tela | IP, porta, usuário ou senha do Postgres, Redis ou RabbitMQ errados nas variáveis |
| `docker buildx` não encontrado | atualize o Docker Desktop, ou use o jeito clássico (`docker build` + `docker push`) |
