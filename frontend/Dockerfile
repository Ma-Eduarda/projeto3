# 1) compila o front
FROM node:20-alpine AS construir
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# 2) serve com nginx e encaminha /api para o backend
FROM nginx:alpine
ENV API_URL=http://backend:3000
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=construir /app/dist /usr/share/nginx/html
EXPOSE 80
