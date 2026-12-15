# Implantação da Cantina da Fila no Laboratório

Este documento apresenta o passo a passo para implantar e demonstrar o projeto Cantina da Fila utilizando Docker Swarm.

## 1. Informações do projeto

**Repositório:** https://github.com/Ma-Eduarda/projeto3

**Imagens Docker Hub:**
- `mdudaa/projeto3-backend:1.0`
- `mdudaa/projeto3-frontend:1.0`

**Serviços da aplicação:**

| Serviço | Função |
|---|---|
| Frontend | Interface da cantina |
| Backend | API responsável pelos pedidos |
| Worker | Processamento dos pedidos |
| RabbitMQ | Fila de mensagens |
| PostgreSQL | Banco de dados |
| Redis | Cache |

O PostgreSQL, Redis e RabbitMQ serão utilizados a partir das instâncias disponibilizadas pelo laboratório.

---

## 2. Verificar o ambiente

Todos os comandos de implantação devem ser executados no computador Manager do Docker Swarm.

Verificar a versão do Docker:

```bash
docker --version
```

Verificar o estado do Swarm:

```bash
docker info
```

Verificar os computadores participantes do cluster:

```bash
docker node ls
```

**O que verificar:**
- O Swarm deve estar ativo.
- Deve existir um Manager.
- Os demais computadores devem aparecer como nós do cluster.
- Os nós que serão utilizados precisam estar disponíveis (`Ready`).

Se o Swarm não estiver ativo, solicite ao professor ou técnico a configuração do cluster. Não inicialize outro cluster sem autorização.

---

## 3. Baixar o projeto

No computador Manager, execute:

```bash
git clone https://github.com/Ma-Eduarda/projeto3.git
```

Acesse a pasta:

```bash
cd projeto3
```

Confira os arquivos:

```bash
ls
```

Os arquivos necessários para esta implantação incluem:

- `docker-stack.yml`
- `.env.hub.example`
- `backend/`
- `frontend/`

---

## 4. Configurar as variáveis de ambiente

Criar o arquivo de configuração:

```bash
cp .env.hub.example .env
```

Abrir para edição:

```bash
nano .env
```

Preencher com os dados fornecidos pelo laboratório.

Exemplo de configuração:

```env
DOCKERHUB_USUARIO=mdudaa
VERSAO=1.0

PG_HOST=IP_DO_POSTGRES
PG_PORTA=5432
PG_USUARIO=USUARIO
PG_SENHA=SENHA
PG_BANCO=NOME_DO_BANCO

REDIS_HOST=IP_DO_REDIS
REDIS_PORTA=6379
REDIS_SENHA=

RABBIT_URL=URL_DE_CONEXAO_DO_RABBITMQ

ATRASO_MS=1000
```

**Atenção:**
- Substitua os valores de exemplo pelos dados reais.
- Não utilize `localhost` para os serviços externos, pois eles estão em outros computadores.
- A URL do RabbitMQ deve conter o endereço, a porta e as credenciais necessárias.
- Não compartilhe o arquivo `.env` nem publique suas senhas no GitHub.

Salvar no Nano:
- `Ctrl + O`
- `Enter`
- `Ctrl + X`

Proteger o arquivo:

```bash
chmod 600 .env
```

Carregar as variáveis no terminal:

```bash
set -a
source .env
set +a
```

---

## 5. Validar a configuração

Antes de implantar, execute:

```bash
docker stack config -c docker-stack.yml > /dev/null && echo "Configuração válida!"
```

Se aparecer:

```text
Configuração válida!
```

O arquivo foi interpretado corretamente.

Se ocorrer algum erro, confira as variáveis do `.env` e a configuração do `docker-stack.yml`.

---

## 6. Baixar as imagens Docker

As imagens já foram publicadas no Docker Hub.

Baixar o backend:

```bash
docker pull mdudaa/projeto3-backend:1.0
```

Baixar o frontend:

```bash
docker pull mdudaa/projeto3-frontend:1.0
```

Não é necessário construir as imagens novamente se elas já estiverem publicadas e a versão desejada estiver disponível.

Como as imagens são públicas, não é necessário fazer login no Docker Hub para baixá-las.

---

## 7. Implantar a aplicação no Docker Swarm

Executar:

```bash
docker stack deploy -c docker-stack.yml cantina
```

Esse comando solicita ao Docker Swarm a implantação dos serviços definidos no arquivo `docker-stack.yml`.

O nome do Stack será `cantina`.

A configuração atual define três serviços da aplicação:
- Backend
- Worker
- Frontend

Cada serviço está configurado inicialmente com uma réplica.

---

## 8. Verificar os serviços implantados

Listar os serviços:

```bash
docker stack services cantina
```

Verificar onde os serviços estão executando:

```bash
docker stack ps cantina
```

Verificar o estado dos nós:

```bash
docker node ls
```

**O que observar:**

- Os serviços devem aparecer na listagem.
- As réplicas devem atingir a quantidade desejada.
- As tarefas devem estar em execução (`Running`).
- A listagem do Stack mostra em quais nós os containers foram agendados.

A distribuição depende do agendamento do Swarm. Ter vários computadores no cluster não significa que cada serviço ficará obrigatoriamente em um computador diferente.

---

## 9. Verificar os logs

### Backend

```bash
docker service logs cantina_backend
```

### Worker

```bash
docker service logs cantina_worker
```

### Frontend

```bash
docker service logs cantina_frontend
```

No worker, deve aparecer uma mensagem semelhante a:

```text
Cozinha (worker) aguardando pedidos na fila...
```

Quando um pedido for processado, deve aparecer algo semelhante a:

```text
Pedido pronto: Pizza Margherita (mesa 1)
```

Se algum serviço não iniciar, consulte seus logs para identificar o erro.

---

## 10. Acessar a aplicação

Em um computador do laboratório, abra o navegador.

Acesse:

```text
http://IP_DO_MANAGER:8080
```

Substitua `IP_DO_MANAGER` pelo endereço IP real do computador Manager.

Para verificar a saúde da API:

```text
http://IP_DO_MANAGER:8080/api/saude
```

A resposta esperada é:

```json
{"ok":true}
```

---

## 11. Realizar a demonstração

Com a aplicação aberta:

1. Escolha um prato no cardápio.
2. Informe o número da mesa.
3. Envie o pedido.
4. Observe o pedido sendo recebido pelo sistema.
5. Abra os logs do worker.
6. Observe a mensagem de processamento.
7. Confira se o pedido aparece na lista da interface.
8. Verifique a quantidade de pedidos na fila e no banco.
9. Observe a informação sobre a origem dos dados (Redis ou banco).

Para demonstrar vários pedidos, utilize a opção de simulação de horário de pico, que envia dez pedidos.

### Comandos úteis durante a demonstração

Ver serviços:

```bash
docker stack services cantina
```

Ver distribuição:

```bash
docker stack ps cantina
```

Acompanhar logs do worker:

```bash
docker service logs -f cantina_worker
```

Acompanhar logs do backend:

```bash
docker service logs -f cantina_backend
```

Sair do acompanhamento dos logs:

```text
Ctrl + C
```

Isso encerra apenas o acompanhamento, não os serviços.

---

## 12. Problemas comuns

### Os serviços não iniciam

Verificar:

```bash
docker stack ps cantina
```

Consultar os logs do serviço que apresentou problema.

### O backend não conecta ao PostgreSQL

Verificar:
- Endereço IP.
- Porta.
- Usuário e senha.
- Nome do banco.
- Permissão de acesso remoto.
- Firewall do laboratório.

### O worker não conecta ao RabbitMQ

Verificar:
- URL de conexão.
- Usuário e senha.
- Endereço e porta.
- Disponibilidade do RabbitMQ.

### O Redis não conecta

Verificar:
- Endereço IP.
- Porta.
- Senha, caso exista.
- Acesso de rede entre os computadores.

### A interface abre, mas não carrega os pedidos

Verificar os logs do backend e do frontend.

Também conferir se a variável `API_URL` do frontend no `docker-stack.yml` aponta para:

```text
http://cantina_backend:3000
```

Essa comunicação depende da rede overlay do Swarm e do nome correto do serviço.

### Os serviços não aparecem em computadores diferentes

Verificar:

```bash
docker stack ps cantina
```

O arquivo atual define uma réplica por serviço. O Swarm pode agendar os serviços no mesmo computador. Para exigir distribuição diferente, seria necessário alterar a estratégia de implantação de acordo com a estrutura e as exigências do laboratório.

---

## 13. Encerrar a implantação

Somente depois da apresentação, se o professor autorizar a remoção:

```bash
docker stack rm cantina
```

Esse comando remove os serviços do Stack `cantina`.

**Atenção:** não remova nem reinicie os serviços compartilhados de PostgreSQL, Redis e RabbitMQ do laboratório. Eles não fazem parte do Stack da aplicação.

---

## 14. Resumo dos comandos principais

| Objetivo | Comando |
|---|---|
| Ver nós do cluster | `docker node ls` |
| Ver serviços | `docker stack services cantina` |
| Ver tarefas e distribuição | `docker stack ps cantina` |
| Validar configuração | `docker stack config -c docker-stack.yml` |
| Implantar aplicação | `docker stack deploy -c docker-stack.yml cantina` |
| Ver logs do backend | `docker service logs cantina_backend` |
| Ver logs do worker | `docker service logs cantina_worker` |
| Remover aplicação | `docker stack rm cantina` |

## 15. Objetivo da demonstração

Demonstrar a implantação da Cantina da Fila em um ambiente Docker Swarm, mostrando a comunicação entre os serviços, o recebimento de pedidos por meio do RabbitMQ, o processamento pelo worker, o armazenamento no PostgreSQL e a utilização do Redis como cache.

**Importante:** este roteiro pressupõe que o cluster Swarm já esteja configurado e que os serviços externos do laboratório estejam acessíveis. A implantação só será considerada concluída depois de testar um pedido pela interface e confirmar seu processamento e armazenamento.
