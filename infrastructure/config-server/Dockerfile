# Stage 1: Build
FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app

# Copy TOÀN BỘ dự án để Maven không báo lỗi thiếu module
COPY . .

# Chỉ build đúng module config-server để tiết kiệm thời gian
RUN mvn clean package -DskipTests -pl infrastructure/config-server -am

# Stage 2: Run
FROM eclipse-temurin:21-jre-alpine
RUN apk add --no-cache netcat-openbsd
WORKDIR /app
COPY --from=build /app/infrastructure/config-server/target/app.jar app.jar
COPY infrastructure/config-repo ./infrastructure/config-repo
ENV JAVA_OPTS="-Xms128m -Xmx256m"
ENV SPRING_CLOUD_CONFIG_SERVER_NATIVE_SEARCH_LOCATIONS="file:/app/infrastructure/config-repo"
EXPOSE 8888
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
