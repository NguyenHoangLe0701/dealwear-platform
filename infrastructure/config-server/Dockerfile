# Stage 1: Build
FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app

COPY pom.xml .
COPY common-lib ./common-lib
COPY infrastructure ./infrastructure
COPY gateway ./gateway
COPY service ./service

RUN mvn clean package -DskipTests -pl infrastructure/config-server -am

# Stage 2: Run
FROM eclipse-temurin:21-jre-alpine

# Cài đặt curl để kiểm tra sức khỏe chính xác hơn (S7031)
RUN addgroup -S dealwear && \
    adduser -S dw_user -G dealwear && \
    apk add --no-cache curl

WORKDIR /app

COPY --from=build /app/infrastructure/config-server/target/app.jar app.jar
COPY infrastructure/config-repo ./infrastructure/config-repo

# Bảo mật (S6504): Quyền đọc/chạy cho user thường
RUN chmod 555 app.jar && \
    chmod -R 555 ./infrastructure/config-repo

USER dw_user

ENV JAVA_OPTS="-Xms128m -Xmx256m"
ENV SPRING_CLOUD_CONFIG_SERVER_NATIVE_SEARCH_LOCATIONS="file:/app/infrastructure/config-repo"
EXPOSE 8888

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
