FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY . .
RUN mvn package -DskipTests -pl service/search-service -am --settings settings.xml

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S dealwear && adduser -S dealwear -G dealwear
WORKDIR /app
COPY --from=build /app/service/search-service/target/*-SNAPSHOT.jar app.jar
RUN chown -R dealwear:dealwear /app
USER dealwear
ENV JAVA_OPTS="-Xms256m -Xmx512m"
EXPOSE 8086
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
