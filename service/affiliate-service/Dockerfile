FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
COPY common-lib ./common-lib
COPY service/affiliate-service ./service/affiliate-service
RUN mvn package -DskipTests -pl service/affiliate-service -am

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S dealwear && adduser -S dealwear -G dealwear
WORKDIR /app
COPY --from=build /app/service/affiliate-service/target/*.jar app.jar
RUN chown -R dealwear:dealwear /app
USER dealwear
ENV JAVA_OPTS="-Xms256m -Xmx512m"
EXPOSE 8085
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
