# Hướng Dẫn Di Chuyển Sang K8s Native (Loại Bỏ Spring Cloud)

Chào bạn, dựa trên yêu cầu cấu trúc chuẩn Cloud-Native trên Kubernetes, dưới đây là kế hoạch hành động từng bước cực kỳ chi tiết kèm code để bạn copy/paste và fix ngay lập tức lỗi Crash/OOMKilled.

---

## Bước 1: Dọn dẹp `pom.xml` (Ở TẤT CẢ các Microservices)

Bạn cần mở `pom.xml` của tất cả các service (`product-service`, `user-service`, `auth-service`, `search-service`, `notification-service`, `ai-service`, `affiliate-service`) và **XÓA BỎ** các block sau:

```xml
<!-- XÓA BỎ EUREKA -->
<dependency>
    <groupId>org.springframework.cloud</groupId>
    <artifactId>spring-cloud-starter-netflix-eureka-client</artifactId>
</dependency>

<!-- XÓA BỎ CONFIG CLIENT (Nếu có) -->
<dependency>
    <groupId>org.springframework.cloud</groupId>
    <artifactId>spring-cloud-starter-config</artifactId>
</dependency>
```

---

## Bước 2: Xóa Annotation trong mã Java

Mở file Main Application của tất cả các services (ví dụ: `UserServiceApplication.java`, `ProductServiceApplication.java`...) và **XÓA** dòng annotation `@EnableDiscoveryClient` hoặc `@EnableEurekaClient`.

```java
// XÓA DÒNG NÀY
@EnableDiscoveryClient
@SpringBootApplication
public class UserServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(UserServiceApplication.class, args);
    }
}
```

---

## Bước 3: Cấu Hình Inter-Service Communication (K8s DNS)

Trong K8s, để các service gọi nhau, chúng ta KHÔNG cần Eureka. K8s DNS sẽ tự phân giải tên Service thành IP của Pod.

**Nếu bạn dùng FeignClient:**
```java
// THAY ĐỔI
// @FeignClient(name = "product-service") // Cách cũ dùng Eureka
// THÀNH:
@FeignClient(name = "product-service", url = "http://product-service:8080") // Trỏ trực tiếp qua K8s DNS
public interface ProductClient { ... }
```

**Nếu bạn dùng WebClient hoặc RestTemplate:**
Bỏ Annotation `@LoadBalanced` đi (vì K8s Service đã tự Load Balance ở L4).
```java
@Configuration
public class WebClientConfig {
    @Bean
    // KHÔNG CẦN @LoadBalanced nữa
    public WebClient.Builder webClientBuilder() {
        return WebClient.builder();
    }
}
```
Khi gọi API, chỉ cần truyền cứng URL: `http://product-service:8080/api/...`

---

## Bước 4: Chuyển Đổi Cấu Hình (Spring Boot Config)

Xóa bỏ việc phụ thuộc vào Spring Cloud Config, thay vào đó đọc cấu hình từ K8s ConfigMap thông qua biến môi trường (Environment Variables) hoặc mount trực tiếp. 

Trong `application.yml` của các service, cấu hình thật đơn giản:
```yaml
spring:
  application:
    name: product-service
  datasource:
    url: ${DB_URL}
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
  data:
    redis:
      host: ${REDIS_HOST}
      password: ${REDIS_PASSWORD}
```

---

## Bước 5: Tối Ưu Hóa K8s Manifest (`services.yaml`)

Mở file `infrastructure/helm/dealwear/templates/services.yaml` và chỉnh sửa như sau.

### 5.1. XÓA BỎ TOÀN BỘ `initContainers`

Xóa đoạn cấu hình chờ đợi vô lý này đi để tránh treo hệ thống:
```yaml
      # XÓA TOÀN BỘ KHỐI NÀY
      # initContainers:
      #   - name: wait-for-config-server
      # ...
      #   - name: wait-for-discovery-server
```

### 5.2. XÓA BỎ các Biến Môi Trường thừa

Trong mục `env:` của container chính, XÓA:
```yaml
            # XÓA 2 BIẾN NÀY
            # - name: SPRING_CLOUD_CONFIG_URI
            #   value: "http://config-server:8888"
            # - name: EUREKA_SERVER
            #   value: "discovery-server"
```

### 5.3. Bổ Sung Resource Limits & Requests (Chống OOMKilled)

Để chống Pod bị crash do Out Of Memory (OOM), phải setup Memory Limit cho Spring Boot, đồng thời pass Java Ops cho container.

Cập nhật `services.yaml`:
```yaml
          env:
            # Thêm biến giới hạn bộ nhớ JVM
            - name: JAVA_OPTS
              value: "-Xms256m -Xmx512m"
            # ... (giữ lại các biến DB_URL, JWT_SECRET, etc.)
          resources:
            requests:
              memory: "384Mi"
              cpu: "250m"
            limits:
              memory: "768Mi"   # Đảm bảo Limit > -Xmx
              cpu: "1000m"
```

### 5.4. Tinh Chỉnh Readiness / Liveness Probes
Spring Boot khởi động mất khoảng 10-20 giây. Setup như sau để K8s không "vội vàng" kill Pod:

```yaml
          livenessProbe:
            httpGet:
              path: /actuator/health/liveness
              port: {{ $serviceConfig.containerPort }}
            initialDelaySeconds: 40    # Cho Spring Boot thêm thời gian boot
            periodSeconds: 15
            timeoutSeconds: 5
            failureThreshold: 3
          readinessProbe:
            httpGet:
              path: /actuator/health/readiness
              port: {{ $serviceConfig.containerPort }}
            initialDelaySeconds: 30
            periodSeconds: 10
            failureThreshold: 3
```

---
**Tóm lại:** Hãy thực hiện theo 5 bước trên, đặc biệt là Bước 1 và Bước 5. Nếu bạn muốn tôi dùng các công cụ tự động thay thế chuỗi (Replace) trong file hoặc gỡ bỏ các thư viện `pom.xml` bằng script, hãy ra lệnh tiếp nhé!
