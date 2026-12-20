# RESTAURANTE DA FILA 

## 1. INFORMAÇÕES DO PROJETO

Projeto distribuído desenvolvido com Docker Swarm na estrutura do laboratório LACED.

### Tecnologias utilizadas

- Frontend: React + Vite + Nginx
- Backend: Python + Flask
- Mensageria: RabbitMQ
- Processamento assíncrono: Worker Python
- Banco de dados: PostgreSQL remoto
- Cache: Redis
- Orquestração: Docker Swarm

### Serviços da aplicação

| Serviço | Nome no Docker Swarm |
|---|---|
| Frontend | restaurante_frontend |
| Backend | restaurante_backend |
| Worker | restaurante_worker |

---

# 2. COMO LIGAR O PROJETO NO DIA DA APRESENTAÇÃO

## Passo 1 — Ligar os computadores

Verificar se estão ligados:

- Manager: 10.10.136.24
- PostgreSQL: 10.10.136.16
- Redis e RabbitMQ: 10.10.136.21
- Demais nós necessários do cluster LACED.

## Passo 2 — Entrar no manager

No terminal:

```bash
ssh laced@10.10.136.24
```

Entrar na pasta do projeto:

```bash
cd ~/restaurante
```

## Passo 3 — Verificar o cluster

```bash
docker node ls
```

Os nós necessários devem aparecer como Ready e Active.

## Passo 4 — Iniciar os serviços da aplicação

```bash
docker service scale restaurante_backend=1 restaurante_worker=1 restaurante_frontend=1
```

Esse comando inicia uma réplica de cada serviço.

## Passo 5 — Conferir se tudo iniciou

```bash
docker service ls
```

Resultado esperado:

| Serviço | Réplicas |
|---|---|
| restaurante_backend | 1/1 |
| restaurante_worker | 1/1 |
| restaurante_frontend | 1/1 |

Se algum serviço não iniciar:

```bash
docker service ps restaurante_backend
docker service ps restaurante_worker
docker service ps restaurante_frontend
```

---

# 3. ACESSAR A APLICAÇÃO

Endereço utilizado nos testes:

```text
http://10.10.136.172:3008
```

O IP 10.10.136.172 corresponde ao nó onde encontramos o frontend funcionando. Se o Swarm transferir o serviço para outro nó, verificar sua localização novamente:

```bash
docker service ps restaurante_frontend
```

Consultar os nós:

```bash
docker node ls
```

---

# 4. TESTAR O BACKEND

No manager:

```bash
curl -i http://10.10.136.172:3008/api/saude
```

Resultado esperado:

```text
HTTP/1.1 200 OK
{"ok":true}
```

Esse teste confirma que o frontend Nginx consegue encaminhar a requisição para o backend Flask.

Verificar as configurações do backend:

```bash
docker service inspect restaurante_backend --format '{{range .Spec.TaskTemplate.ContainerSpec.Env}}{{println .}}{{end}}'
```

Ver os logs:

```bash
docker service logs --since 10m restaurante_backend
```

Observação: os logs podem não mostrar nada se a aplicação não estiver configurada para registrar as requisições.

---

# 5. DEMONSTRAR O RABBITMQ

## Acessar o painel

```text
http://10.10.136.21:15672
```

### Informações identificadas

- Usuário: laced
- Senha: l4bl4c3d
- Virtual Host: sd-projeto
- Fila: fila_pedidos

### O que mostrar ao professor

No painel:

1. Entrar em Queues and Streams.
2. Localizar a fila fila_pedidos.
3. Abrir os detalhes.
4. Mostrar o gráfico de movimentação.
5. Mostrar a quantidade de Consumers.

### Informações importantes

- Ready: mensagens aguardando processamento.
- Unacked: mensagens entregues, mas ainda não confirmadas.
- Consumers: consumidores conectados.
- Publish: mensagens publicadas pelo backend.
- Deliver: mensagens entregues ao worker.
- Acknowledge: mensagens confirmadas pelo consumidor.

Nos testes realizados, encontramos um consumidor conectado e movimentação no gráfico.

### Verificar pelo terminal

Entrar no servidor:

```bash
ssh laced@10.10.136.21
```

Listar as filas:

```bash
sudo rabbitmqctl list_queues -p sd-projeto name messages_ready messages_unacknowledged consumers
```

Ver conexões:

```bash
sudo rabbitmqctl list_connections user vhost state
```

---

# 6. DEMONSTRAR O WORKER PYTHON

No manager:

```bash
docker service logs -f restaurante_worker
```

Exemplo de mensagem observada:

```text
Pedido pronto: Pizza Margherita (mesa 5)
```

Isso demonstra que o worker está consumindo mensagens do RabbitMQ e processando os pedidos.

Para sair do acompanhamento:

```text
CTRL + C
```

Isso não interrompe o serviço.

---

# 7. DEMONSTRAR O REDIS

Servidor Redis:

```text
10.10.136.21
```

## Entrar no servidor

```bash
ssh laced@10.10.136.21
```

## Testar conexão

```bash
redis-cli ping
```

Resultado esperado:

```text
PONG
```

## Mostrar as chaves do projeto

```bash
redis-cli keys 'pedidos:*'
```

Chave encontrada nos testes:

```text
pedidos:lista
```

## Mostrar o conteúdo do cache

```bash
redis-cli GET pedidos:lista
```

## Verificar o tipo da chave

```bash
redis-cli TYPE pedidos:lista
```

## Verificar o tempo de expiração

```bash
redis-cli TTL pedidos:lista
```

Interpretação:

- Número positivo: segundos restantes.
- -1: chave sem expiração.
- -2: chave inexistente.

## Demonstrar o Redis em tempo real

```bash
redis-cli MONITOR
```

Deixar aberto enquanto consulta os pedidos pela aplicação.

Operações que podem aparecer:

- GET: consulta ao cache.
- SET: gravação no cache.
- DEL: remoção ou invalidação do cache.

Para sair:

```text
CTRL + C
```

Atenção: o Redis é compartilhado com outros projetos do laboratório. O MONITOR pode mostrar comandos de outros usuários. Não apagar chaves nem executar FLUSHALL ou FLUSHDB.

---

# 8. DEMONSTRAR O POSTGRESQL

Servidor:

```text
10.10.136.16
```

Porta:

```text
5432
```

Banco:

```text
restaurante
```

Acesso pelo DBeaver.

### O que mostrar

1. Abrir o DBeaver.
2. Conectar ao banco restaurante.
3. Localizar a tabela pedidos.
4. Abrir um editor SQL.
5. Executar:

```sql
SELECT * FROM pedidos LIMIT 20;
```

Isso mostra os pedidos armazenados no PostgreSQL.

O banco está em outra máquina, separado dos serviços da aplicação.

---

# 9. DEMONSTRAÇÃO COMPLETA DO PROJETO

Ordem recomendada:

1. Abrir a Cantina da Fila.
2. Fazer um pedido pela interface.
3. Mostrar a mensagem sendo processada nos logs do worker.
4. Abrir o RabbitMQ e mostrar a fila fila_pedidos.
5. Mostrar o pedido gravado no PostgreSQL pelo DBeaver.
6. Mostrar a chave pedidos:lista no Redis.
7. Mostrar o MONITOR do Redis durante uma consulta.
8. Mostrar o Docker Swarm com os serviços ativos.

---

# 10. PORTAINER

Endereço:

```text
http://10.10.136.24:9000
```

Credenciais identificadas:

- Usuário: admin
- Senha: adminl4bl4c3d

### O que mostrar

No Portainer:

1. Entrar no ambiente do Docker Swarm.
2. Abrir Services.
3. Localizar os serviços restaurante_backend, restaurante_worker e restaurante_frontend.
4. Mostrar o estado das réplicas.

O Portainer é uma interface gráfica para visualizar e administrar o ambiente Docker.

---

# 11. COMO PARAR A APLICAÇÃO DEPOIS DOS TESTES

No manager:

```bash
cd ~/restaurante
```

Parar somente os serviços da sua aplicação:

```bash
docker service scale restaurante_backend=0 restaurante_worker=0 restaurante_frontend=0
```

Isso mantém a stack, as configurações e os dados armazenados.

Não remover a stack.

---

# 12. COMO REINICIAR OS SERVIÇOS SE NECESSÁRIO

Se os serviços estiverem parados:

```bash
docker service scale restaurante_backend=1 restaurante_worker=1 restaurante_frontend=1
```

Se algum serviço estiver travado e você precisar forçar a recriação de suas tarefas, pode usar:

```bash
docker service update --force restaurante_backend
docker service update --force restaurante_worker
docker service update --force restaurante_frontend
```

Usar somente se necessário, pois os comandos recriam as tarefas.

Depois conferir:

```bash
docker service ls
```

---

# 13. INFORMAÇÕES IMPORTANTES DO AMBIENTE

## Endereços dos servidores

| Serviço | IP | Porta |
|---|---|---|
| Manager | 10.10.136.24 | SSH 22 |
| PostgreSQL | 10.10.136.16 | 5432 |
| Redis | 10.10.136.21 | 6379 |
| RabbitMQ | 10.10.136.21 | 5672 |
| RabbitMQ Management | 10.10.136.21 | 15672 |
| Frontend | 10.10.136.172 | 3008 |
| Portainer | 10.10.136.24 | 9000 |

## Credenciais identificadas

### Manager

```text
Usuário: laced
```

### Redis / RabbitMQ

```text
Usuário RabbitMQ: laced
Senha: l4bl4c3d
```

O Redis respondeu PONG sem senha nos testes realizados.

### Portainer

```text
Usuário: admin
Senha: adminl4bl4c3d
```

### PostgreSQL

```text
Usuário: postgres
Senha: 123456
Banco: restaurante
```

Credenciais utilizadas no ambiente de laboratório. Não compartilhar publicamente nem reutilizar fora dele.

---

# 14. CUIDADOS IMPORTANTES

- Não executar docker stack rm restaurante.
- Não executar docker volume rm.
- Não executar docker swarm leave.
- Não executar docker swarm init.
- Não executar FLUSHALL ou FLUSHDB no Redis.
- Não clicar em Purge ou Delete no RabbitMQ.
- Não remover serviços de outros projetos do laboratório.
- Não desligar os servidores compartilhados sem autorização.
- Não apagar o banco restaurante.

**IMPORTANTE:** RabbitMQ, Redis e PostgreSQL estão em servidores do laboratório. Para a apresentação, eles precisam estar ligados e acessíveis. O Portainer também é um serviço compartilhado; não reiniciá-lo nem reiniciar o RabbitMQ inteiro sem autorização do responsável pelo LACED.

---

# 15. COMANDOS PRINCIPAIS — RESUMO RÁPIDO

Para usar no dia da apresentação:

```bash
# 1. Entrar no manager
ssh laced@10.10.136.24

# 2. Entrar na pasta
cd ~/restaurante

# 3. Conferir cluster
docker node ls

# 4. Iniciar aplicação
docker service scale restaurante_backend=1 restaurante_worker=1 restaurante_frontend=1

# 5. Conferir serviços
docker service ls

# 6. Acompanhar worker
docker service logs -f restaurante_worker

# 7. Conferir frontend/backend
curl -i http://10.10.136.172:3008/api/saude

# 8. Entrar no Redis/RabbitMQ
ssh laced@10.10.136.21

# 9. Testar Redis
redis-cli ping

# 10. Mostrar cache
redis-cli keys 'pedidos:*'

# 11. Mostrar Redis em tempo real
redis-cli MONITOR
```

**Objetivo da apresentação:** demonstrar que o frontend e o backend funcionam no cluster LACED, que o backend acessa o PostgreSQL remoto, publica mensagens no RabbitMQ, que o worker consome e processa essas mensagens e que o Redis é utilizado para armazenar dados em cache.****

# 16. ATUALIZAR O FRONTEND (VERSÃO 1.1)

## No computador onde está o projeto

```bash
cd ~/Downloads/projeto3

docker login

docker buildx build \
  --platform linux/amd64 \
  -t mdudaa/projeto3-frontend:1.1 \
  --push ./frontend
```

## No manager do LACED

```bash
ssh laced@10.10.136.24

cd ~/restaurante

docker service update --image mdudaa/projeto3-frontend:1.1 restaurante_frontend
```

## Verificar atualização

```bash
docker service ls

docker service ps restaurante_frontend

docker service logs --tail 50 restaurante_frontend
```

## Acessar a aplicação

```text
http://10.10.136.172:3008
```

## Voltar para a versão anterior, se necessário

```bash
docker service update --image mdudaa/projeto3-frontend:1.0 restaurante_frontend
```

**Observação:** somente o frontend é atualizado. Backend e worker permanecem na versão 1.0.
