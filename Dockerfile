# Live demo image: builds the React app and the Spring Boot API into ONE container.
# Render (or any Docker host) builds this file automatically from the repo root.

# 1) Build the React frontend
FROM node:20-alpine AS frontend
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
# "/" = call the same server that serves the page
ENV VITE_API_URL=/
RUN npm run build

# 2) Build the Spring Boot backend with the React files inside it
FROM maven:3.9-eclipse-temurin-17 AS backend
WORKDIR /app
COPY backend/pom.xml ./
RUN mvn -q dependency:go-offline
COPY backend/src ./src
COPY --from=frontend /app/dist ./src/main/resources/static
RUN mvn -q -DskipTests package

# 3) Small image that only runs the jar
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=backend /app/target/*.jar app.jar
ENV SPRING_PROFILES_ACTIVE=demo
ENV JAVA_OPTS="-Xmx350m -Xss512k -XX:+UseSerialGC -XX:TieredStopAtLevel=1"
EXPOSE 8080
CMD ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
