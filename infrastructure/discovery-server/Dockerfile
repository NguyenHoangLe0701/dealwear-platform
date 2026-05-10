FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
COPY common-lib ./common-lib
COPY infrastructure/discovery-server ./infrastructure/discovery-server
RUN mvn package -DskipTests -pl infrastructure/discovery-server -am

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S dealwear && adduser -S dealwear -G dealwear
WORKDIR /app
COPY --from=build /app/infrastructure/discovery-server/target/*.jar app.jar
RUN chown -R dealwear:dealwear /app
USER dealwear
ENV JAVA_OPTS="-Xms128m -Xmx256m"
EXPOSE 8761
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
