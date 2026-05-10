FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app
# Copy parent pom and common-lib first for better caching
COPY pom.xml .
COPY common-lib ./common-lib
COPY service/auth-service ./service/auth-service
RUN mvn package -DskipTests -pl service/auth-service -am

FROM eclipse-temurin:21-jre-alpine
# Create a non-root user to run the app
RUN addgroup -S dealwear && adduser -S dealwear -G dealwear

WORKDIR /app

# Copy the jar and change ownership to the non-root user
COPY --from=build /app/service/auth-service/target/*.jar app.jar
RUN chown -R dealwear:dealwear /app

# Switch to the non-root user
USER dealwear

ENV JAVA_OPTS="-Xms256m -Xmx512m"
EXPOSE 8082
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
