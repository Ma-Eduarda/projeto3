# Implantação da Cantina da Fila no Laboratório

## 1. Objetivo

Este guia apresenta os passos para executar o projeto Cantina da Fila em um computador do laboratório utilizando Docker Compose e imagens publicadas no Docker Hub.

**Não é necessário clonar ou baixar o projeto do GitHub.** Serão utilizados apenas o arquivo Docker Compose, o arquivo `.env` e as imagens disponíveis no Docker Hub.

## 2. Requisitos

- Docker instalado no computador.
- Docker Compose instalado.
- Acesso à rede do laboratório.
- Imagens publicadas no Docker Hub.
- Credenciais de acesso ao PostgreSQL, Redis e RabbitMQ.

## 3. Imagens utilizadas

As imagens da aplicação estão disponíveis no Docker Hub:

**Backend:**
https://hub.docker.com/r/mdudaa/projeto3-backend

**Frontend:**
https://hub.docker.com/r/mdudaa/projeto3-frontend

As imagens serão baixadas automaticamente pelo Docker Compose.

## 4. Criar a pasta de implantação

No computador do laboratório, abra o terminal e execute:

```bash
mkdir cantina
cd cantina
```

## 5. Adicionar os arquivos necessários

Dentro da pasta `cantina`, devem ficar dois arquivos:

```text
cantina/
├── docker-compose.hub.yml
└── .env
```

### 5.1. Arquivo docker-compose.hub.yml

Copie o arquivo Docker Compose preparado para a implantação:

```yaml
services:
  backend:
    image: mdudaa/projeto3-backend:1.0
    env_file:
      - .env
    ports:
      - "3000:3000"
    restart: unless-stopped

  worker:
    image: mdudaa/projeto3-backend:1.0
    command: python worker.py
    env_file:
      - .env
    restart: unless-stopped

  frontend:
    image: mdudaa/projeto3-frontend:1.0
    environment:
      API_URL: http://backend:3000
    ports:
      - "8080:80"
    depends_on:
      - backend
    restart: unless-stopped
```

**Observação:** as tags `1.0` devem corresponder às versões efetivamente publicadas no Docker Hub. O comando do worker também deve corresponder ao caminho existente dentro da imagem.

### 5.2. Criar o arquivo .env

O arquivo `.env` contém as configurações necessárias para conectar a aplicação aos serviços disponibilizados pelo laboratório.

Crie o arquivo:

```bash
nano .env
```

Preencha com as configurações:

```env
PG_HOST=10.10.136.16
PG_PORTA=5432
PG_USUARIO=laced
PG_SENHA=SUA_SENHA_POSTGRES
PG_BANCO=restaurante

REDIS_HOST=10.10.136.21
REDIS_PORTA=6379
REDIS_SENHA=SUA_SENHA_REDIS

RABBIT_URL=amqp://USUARIO:SENHA@10.10.136.21:PORTA/
```

**Importante:**
- Substitua os campos de senha pelas credenciais fornecidas pelo laboratório.
- Confirme a porta, o usuário, a senha e o virtual host do RabbitMQ.
- Confirme se o Redis exige usuário ACL.
- Os nomes das variáveis devem corresponder aos utilizados pelo código do projeto.

Para salvar o arquivo no Nano:

1. Pressione `Ctrl + O`.
2. Pressione `Enter`.
3. Pressione `Ctrl + X`.

Não compartilhe o arquivo `.env` publicamente, pois ele contém credenciais.

## 6. Baixar as imagens do Docker Hub

Dentro da pasta `cantina`, execute:

```bash
docker compose -f docker-compose.hub.yml pull
```

Esse comando baixa as imagens do backend e do frontend publicadas no Docker Hub.

Se as imagens forem públicas, não é necessário fazer login. Caso sejam privadas, execute `docker login` antes.

## 7. Iniciar a aplicação

Depois de baixar as imagens, execute:

```bash
docker compose -f docker-compose.hub.yml up -d
```

Esse comando inicia os três serviços:

| Serviço | Responsabilidade |
|---|---|
| backend | Recebe as requisições da interface e envia os pedidos para a fila RabbitMQ. |
| worker | Consome os pedidos da fila, processa e salva as informações no PostgreSQL. |
| frontend | Disponibiliza a interface para os usuários. |

O PostgreSQL, o Redis e o RabbitMQ são serviços externos disponibilizados pelo laboratório.

## 8. Verificar os containers

Para verificar se os serviços estão funcionando:

```bash
docker compose -f docker-compose.hub.yml ps
```

Para acompanhar os logs:

```bash
docker compose -f docker-compose.hub.yml logs -f
```

Para consultar os logs de um serviço específico:

```bash
docker compose -f docker-compose.hub.yml logs backend
docker compose -f docker-compose.hub.yml logs worker
docker compose -f docker-compose.hub.yml logs frontend
```

## 9. Acessar a aplicação

Após iniciar os containers, acesse pelo navegador:

```text
http://IP_DO_COMPUTADOR_DO_LABORATORIO:8080
```

Para testar a saúde do backend, caso a porta 3000 esteja publicada:

```bash
curl http://localhost:3000/api/saude
```

A resposta esperada é semelhante a:

```json
{"ok":true}
```

## 10. Possíveis conflitos de portas

Se ocorrer erro informando que uma porta já está sendo utilizada, verifique:

```bash
sudo ss -tulpn | grep -E ':3000|:8080'
```

Se a porta 3000 estiver ocupada, altere no Compose:

```yaml
ports:
  - "3001:3000"
```

Se a porta 8080 estiver ocupada, altere:

```yaml
ports:
  - "8081:80"
```

O número da esquerda representa a porta do computador. O número da direita representa a porta interna do container.

Se houver alteração, reinicie a implantação:

```bash
docker compose -f docker-compose.hub.yml up -d
```

Nesse caso, não é necessário reconstruir ou enviar as imagens novamente para o Docker Hub.

## 11. Comandos úteis

**Verificar os containers:**

```bash
docker compose -f docker-compose.hub.yml ps
```

**Ver os logs:**

```bash
docker compose -f docker-compose.hub.yml logs -f
```

**Parar os serviços:**

```bash
docker compose -f docker-compose.hub.yml down
```

**Iniciar novamente:**

```bash
docker compose -f docker-compose.hub.yml up -d
```

**Atualizar as imagens do Docker Hub:**

```bash
docker compose -f docker-compose.hub.yml pull
docker compose -f docker-compose.hub.yml up -d
```

## 12. Observações importantes

- O Docker Compose organiza e inicia os containers da aplicação.
- As imagens do backend e frontend são obtidas pelo Docker Hub.
- O arquivo `.env` fornece as configurações de conexão aos serviços externos.
- O worker é um serviço independente do backend, mas utiliza a mesma imagem.
- O PostgreSQL armazena os pedidos permanentemente.
- O RabbitMQ gerencia a fila de pedidos.
- O Redis é utilizado como cache.
- O banco `restaurante` deve existir e suas tabelas precisam estar criadas antes da utilização da aplicação.
- O computador que executa os containers precisa conseguir acessar os IPs dos serviços do laboratório.

**Importante:** a implantação depende de as credenciais, as conexões de rede, as tabelas do banco e a configuração do worker estarem corretas.
