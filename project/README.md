# Despliegue de Aplicacion Web con Docker

Aplicacion web compuesta por:

- Frontend: React + TypeScript
- Backend: Java (Spring Boot)
- Base de datos: MySQL (imagen oficial de Docker Hub)

Arquitectura:

`Usuario -> Frontend -> Backend -> Base de Datos`

## Estructura del proyecto

```text
project/
  README.md
  backend/
    Dockerfile
    ...
  frontend/
    Dockerfile
    ...
```

## Funcionalidad implementada

API de productos:

- `GET /products` obtener productos
- `POST /products` crear producto
- `DELETE /products/{id}` eliminar producto

Estructura de producto:

- `id`
- `name`
- `price`

## 1. Construir imagenes Docker (multi-stage)

Desde la carpeta `project`:

```bash
# Construir imagen Docker del backend (multi-stage)
docker build -t products-backend ./backend

# Construir imagen Docker del frontend (multi-stage)
docker build -t products-frontend ./frontend
```

## 2. Crear redes Docker personalizadas

```bash
# Red para comunicacion frontend <-> backend
docker network create front-back-net

# Red para comunicacion backend <-> base de datos
docker network create back-db-net
```

- `front-back-net`: comunicacion frontend <-> backend
- `back-db-net`: comunicacion backend <-> base de datos

## 3. Crear volumen para persistencia de datos

```bash
# Volumen persistente para datos de MySQL
docker volume create mysql-products-data
```

El volumen mantiene los datos aunque elimines el contenedor MySQL.

## 4. Ejecutar contenedores

### 4.1 Base de datos (MySQL oficial)

```bash
# Contenedor de base de datos MySQL usando imagen oficial + volumen persistente
docker run -d --name db --network back-db-net -e MYSQL_ROOT_PASSWORD=root123 -e MYSQL_DATABASE=productsdb -e MYSQL_USER=appuser -e MYSQL_PASSWORD=apppass -v mysql-products-data:/var/lib/mysql -p 3306:3306 mysql:8.4
```

### 4.2 Backend (variables de entorno para DB)

```bash
# Contenedor backend conectado a red de DB y configurado por variables de entorno
docker run -d --name backend --network back-db-net -e DB_HOST=db -e DB_PORT=3306 -e DB_USER=appuser -e DB_PASSWORD=apppass -e DB_NAME=productsdb -p 8080:8080 products-backend
```

Conectar backend a la red de frontend:

```bash
# Conectar backend tambien a la red del frontend
docker network connect front-back-net backend
```

### 4.3 Frontend

```bash
# Contenedor frontend conectado a la red frontend-backend
docker run -d --name frontend --network front-back-net -p 3000:80 products-frontend
```

## 5. Acceso al sistema

- Frontend: `http://localhost:3000`
- Backend API directa: `http://localhost:8080/products`

## 6. Pruebas rapidas de API

Crear producto:

```bash
curl -X POST http://localhost:8080/products -H "Content-Type: application/json" -d "{\"name\":\"Teclado\",\"price\":99.90}"
```

Listar productos:

```bash
curl http://localhost:8080/products
```

Eliminar producto:

```bash
curl -X DELETE http://localhost:8080/products/1
```

## 7. Limpieza opcional

```bash
# Detener y eliminar contenedores
docker rm -f frontend backend db

# Eliminar redes personalizadas
docker network rm front-back-net back-db-net

# Eliminar volumen persistente
docker volume rm mysql-products-data
```
