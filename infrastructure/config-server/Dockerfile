# Stage 1: Build
FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app

COPY pom.xml .
COPY common-lib/pom.xml common-lib/
COPY infrastructure/pom.xml infrastructure/
COPY infrastructure/config-server/pom.xml infrastructure/config-server/
COPY gateway/pom.xml gateway/
COPY service/pom.xml service/

COPY common-lib common-lib
COPY infrastructure/config-server infrastructure/config-server

RUN mvn clean package -DskipTests -pl infrastructure/config-server -am

# Stage 2: Run
FROM eclipse-temurin:21-jre-alpine

# Tạo User và cài đặt tool (S7031)
RUN addgroup -S dealwear && \
    adduser -S dw_user -G dealwear && \
    apk add --no-cache netcat-openbsd

WORKDIR /app

# SỬA LỖI S6504: Không dùng --chown cho user thường ở đây. 
# Mặc định file sẽ thuộc về root, đảm bảo tính bất biến (Immutability).
COPY --from=build /app/infrastructure/config-server/target/app.jar app.jar
COPY infrastructure/config-repo ./infrastructure/config-repo

# Đảm bảo User thường có quyền Đọc và Thực thi nhưng KHÔNG có quyền Ghi (S6504)
RUN chmod 555 app.jar && \
    chmod -R 555 ./infrastructure/config-repo

# Chạy với quyền User thường
USER dw_user

ENV JAVA_OPTS="-Xms128m -Xmx256m"
ENV SPRING_CLOUD_CONFIG_SERVER_NATIVE_SEARCH_LOCATIONS="file:/app/infrastructure/config-repo"
EXPOSE 8888

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
