# Build stage
FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app

# Copy the entire monorepo structure to resolve dependencies
COPY pom.xml .
COPY common-lib common-lib
COPY gateway gateway

# Install common-lib and build gateway
RUN mvn -pl common-lib install -DskipTests
RUN mvn -pl gateway clean package -DskipTests

# Run stage
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/gateway/target/*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
