# Etapa 1: compilar el frontend React
FROM node:22-alpine AS build

# Carpeta de trabajo dentro del contenedor de build
WORKDIR /app

# Copiamos archivos de dependencias
COPY package*.json ./

# Instalacion limpia y reproducible de dependencias
RUN npm ci

# Copiamos todo el codigo y generamos archivos estaticos en /dist
COPY . .
RUN npm run build

# Etapa 2: servir archivos estaticos con Nginx
FROM nginx:1.27-alpine

# Configuracion de Nginx (incluye proxy al backend)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiamos build final del frontend
COPY --from=build /app/dist /usr/share/nginx/html

# Puerto HTTP del frontend
EXPOSE 80

# Comando de arranque de Nginx en primer plano
CMD ["nginx", "-g", "daemon off;"]
