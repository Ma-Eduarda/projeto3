# COMANDOS PARA APRESENTAÇÃO – CANTINA DA FILA

### 1. Verificar o cluster
```bash
docker node ls
```

### 2. Ver serviços do projeto
```bash
docker stack services restaurante
```

### 3. Ver contêineres em execução
```bash
docker ps
```

### 4. Ver tarefas dos serviços
```bash
docker service ps restaurante_backend
docker service ps restaurante_worker
docker service ps restaurante_frontend
```

### 5. Acompanhar logs do Worker
```bash
docker service logs -f restaurante_worker
```

### 6. Acompanhar logs do Backend
```bash
docker service logs -f restaurante_backend
```

### 7. Ver logs do Frontend
```bash
docker service logs -f restaurante_frontend
```

### 8. Verificar saúde da API
```bash
curl http://localhost:3008/api/saude
```

### 9. Ver status dos serviços
```bash
curl http://localhost:3008/api/status
```

### 10. Listar pedidos
```bash
curl http://localhost:3008/api/pedidos
```

### 11. Ver imagens Docker
```bash
docker images
```

### 12. Ver stacks implantadas
```bash
docker stack ls
```

### 13. Derrubar toda a stack
```bash
docker stack rm restaurante
```

### 14. Subir a stack novamente
```bash
docker stack deploy --with-registry-auth -c docker-stack.yml restaurante
```

### 15. Confirmar se foi removida
```bash
docker stack services restaurante
docker ps
```
