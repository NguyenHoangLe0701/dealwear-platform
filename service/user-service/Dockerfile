# Stage 1: Build stage
FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app

# Copy pom.xml gốc và các module cần thiết để build
COPY pom.xml .
COPY common-lib ./common-lib
COPY service/user-service ./service/user-service

# Build common-lib trước vì user-service phụ thuộc vào nó
RUN mvn install -DskipTests -pl common-lib

# Build user-service
RUN mvn package -DskipTests -pl service/user-service

# Stage 2: Run stage
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Copy jar từ stage build
COPY --from=build /app/service/user-service/target/*.jar app.jar

# Giới hạn bộ nhớ cho JVM để không vượt quá giới hạn của Container
ENV JAVA_OPTS="-Xms256m -Xmx512m"

EXPOSE 8081

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
