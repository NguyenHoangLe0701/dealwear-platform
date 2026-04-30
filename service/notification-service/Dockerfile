FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
COPY common-lib ./common-lib
COPY service/notification-service ./service/notification-service
RUN mvn install -DskipTests -pl common-lib
RUN mvn package -DskipTests -pl service/notification-service

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/service/notification-service/target/*.jar app.jar
ENV JAVA_OPTS="-Xms256m -Xmx512m"
EXPOSE 8084
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
