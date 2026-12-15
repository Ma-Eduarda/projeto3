#!/usr/bin/env bash
# Constrói as imagens do backend e do frontend e envia para o Docker Hub.
# Uso:  ./scripts/subir-imagens.sh SEU_USUARIO_DOCKERHUB [VERSAO]
# Antes: docker login
set -e

USUARIO="${1:?Uso: ./scripts/subir-imagens.sh SEU_USUARIO_DOCKERHUB [VERSAO]}"
VERSAO="${2:-1.0}"

for parte in backend frontend; do
  echo ">>> Construindo e enviando projeto3-$parte ($VERSAO)..."
  # linux/amd64 = o tipo de computador da maioria dos servidores (funciona mesmo se o seu for Mac M1/M2/M3)
  docker buildx build \
    --platform linux/amd64 \
    -t "$USUARIO/projeto3-$parte:$VERSAO" \
    -t "$USUARIO/projeto3-$parte:latest" \
    --push "./$parte"
done

echo ""
echo "Pronto! Imagens no Docker Hub:"
echo "  $USUARIO/projeto3-backend:$VERSAO"
echo "  $USUARIO/projeto3-frontend:$VERSAO"
