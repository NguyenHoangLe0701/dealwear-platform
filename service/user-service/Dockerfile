# Build stage
FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app

# Copy the entire monorepo structure to resolve dependencies
COPY pom.xml .
COPY common-lib common-lib
COPY service/user-service service/user-service

# Install common-lib and build user-service
RUN mvn -pl common-lib install -DskipTests
RUN mvn -pl service/user-service clean package -DskipTests

# Run stage
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/service/user-service/target/*.jar app.jar

EXPOSE 8082
ENTRYPOINT ["java", "-jar", "app.jar"]
