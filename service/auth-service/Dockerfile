FROM openjdk:21-slim as builder

WORKDIR /app

COPY mvnw* ./
COPY .mvn .mvn
COPY pom.xml .

RUN chmod +x mvnw && ./mvnw clean package -DskipTests

FROM openjdk:21-slim

WORKDIR /app

COPY --from=builder /app/target/*.jar app.jar

EXPOSE 8081

ENTRYPOINT ["java", "-jar", "app.jar"]
