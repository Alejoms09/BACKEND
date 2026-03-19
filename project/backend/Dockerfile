# Etapa 1: compilar el backend y generar el .jar
FROM maven:3.9.9-eclipse-temurin-17 AS build

# Carpeta de trabajo dentro del contenedor de build
WORKDIR /app

# Copiamos solo el pom para descargar dependencias primero (mejor cache)
COPY pom.xml .
RUN mvn -B -ntp dependency:go-offline

# Copiamos el codigo fuente y construimos el jar final
COPY src ./src
RUN mvn -B -ntp clean package -DskipTests

# Etapa 2: imagen liviana solo para ejecucion
FROM eclipse-temurin:17-jre

# Carpeta de trabajo dentro del contenedor final
WORKDIR /app

# Copiamos el jar empaquetado desde la etapa de build
COPY --from=build /app/target/*.jar app.jar

# Puerto HTTP del backend
EXPOSE 8080

# Comando de arranque del backend
ENTRYPOINT ["java", "-jar", "app.jar"]
