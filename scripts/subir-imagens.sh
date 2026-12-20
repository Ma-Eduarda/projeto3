#!/usr/bin/env bash

set -e

USUARIO="mdudaa"
VERSAO="${1:-1.1}"

echo ">>> Construindo e enviando o frontend ($VERSAO)..."

docker buildx build \
  --platform linux/amd64 \
  -t "$USUARIO/projeto3-frontend:$VERSAO" \
  --push ./frontend

echo "Frontend enviado para o Docker Hub!"