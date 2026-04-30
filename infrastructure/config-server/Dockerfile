FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
COPY infrastructure/config-server ./infrastructure/config-server
RUN mvn package -DskipTests -pl infrastructure/config-server

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/infrastructure/config-server/target/*.jar app.jar
COPY infrastructure/config-repo ./infrastructure/config-repo
ENV JAVA_OPTS="-Xms128m -Xmx256m"
# Trỏ vào thư mục bên trong container
ENV SPRING_CLOUD_CONFIG_SERVER_NATIVE_SEARCH_LOCATIONS="file:/app/infrastructure/config-repo"
EXPOSE 8888
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
