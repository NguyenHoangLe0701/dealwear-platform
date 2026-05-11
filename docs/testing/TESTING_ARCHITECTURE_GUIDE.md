# 🏗️ KIẾN TRÚC TEST CHUẨN PRODUCTION — DEALWEAR PLATFORM

## 📐 CẤU TRÚC THƯ MỤC CHUẨN (Mỗi Service)

```
auth-service/
├── src/main/
│   ├── java/com/dealwear/auth_service/
│   │   ├── config/          # SecurityConfig, WebConfig
│   │   ├── controller/      # REST Controllers
│   │   ├── dto/             # Request/Response DTOs
│   │   ├── entity/          # JPA Entities
│   │   ├── exception/       # Error codes, handlers
│   │   ├── mapper/          # MapStruct mappers
│   │   ├── repository/      # JPA Repositories
│   │   ├── security/        # JWT, OAuth2
│   │   └── service/         # Business logic
│   └── resources/
│       ├── application.properties        ← Production config (ddl-auto=none)
│       ├── logback-spring.xml            ← Logging config
│       └── db/migration/                 ← Flyway migrations (PostgreSQL)
│           ├── V1__initial_schema.sql
│           └── V7__add_version.sql
│
├── src/test/
│   ├── java/com/dealwear/auth_service/
│   │   ├── AuthServiceApplicationTests.java  ← Context Integration Test
│   │   └── service/
│   │       └── AuthServiceTest.java          ← Unit Test (Mockito)
│   └── resources/
│       └── application-test.properties       ← Test profile config ⭐
```

---

## 🎯 3 QUY TẮC VÀNG

### 1. Tách biệt cấu hình bằng Spring Profile

```
❌ SAI (Hardcode trong annotation):
@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    ...
})

✅ ĐÚNG (Dùng Profile):
@SpringBootTest
@ActiveProfiles("test")
```

Spring sẽ tự động tải `application-test.properties` khi profile = "test".

### 2. Phân tầng Test rõ ràng

| Loại Test | Annotation | Database | Mục đích |
|:---|:---|:---|:---|
| **Unit Test** | `@ExtendWith(MockitoExtension.class)` | Không cần | Test logic nghiệp vụ thuần |
| **Integration Test** | `@SpringBootTest` + `@ActiveProfiles("test")` | H2 in-memory | Test toàn bộ Spring Context |
| **E2E Test** (nâng cao) | `@SpringBootTest` + Testcontainers | PostgreSQL thật | Test sát Production nhất |

### 3. Production KHÔNG BAO GIỜ dùng `ddl-auto=update`

| Môi trường | `ddl-auto` | `flyway.enabled` | Lý do |
|:---|:---|:---|:---|
| **Production** | `none` | `true` | Flyway quản lý 100% schema |
| **Test (H2)** | `create-drop` | `false` | H2 không tương thích Flyway PostgreSQL |
| **Test (Testcontainers)** | `none` | `true` | Dùng PostgreSQL thật, Flyway chạy bình thường |

---

## 📋 FILE CẤU HÌNH MẪU: `application-test.properties`

```properties
# === DATABASE (H2 In-Memory) ===
spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1;MODE=PostgreSQL
spring.datasource.driver-class-name=org.h2.Driver
spring.jpa.hibernate.ddl-auto=create-drop
spring.flyway.enabled=false

# === TẮT CÁC DEPENDENCY BÊN NGOÀI ===
eureka.client.enabled=false
spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.data.redis.RedisAutoConfiguration

# === SECRETS (Test-only) ===
jwt.secret=test-secret-key-for-test-only-min-32-bytes-long-test-key-test-key
```

---

## 📋 CLASS TEST MẪU: Integration Test

```java
@SpringBootTest
@ActiveProfiles("test")                    // ← Tải application-test.properties
@DisplayName("Service — Context Test")
class ServiceApplicationTests {

    @Test
    @DisplayName("Spring Context khởi động thành công")
    void contextLoads() {
        // PASS = toàn bộ Bean, Config, Security đã wire đúng
    }
}
```

---

## 📋 CLASS TEST MẪU: Unit Test

```java
@ExtendWith(MockitoExtension.class)        // ← KHÔNG cần Spring Context
@DisplayName("AuthService Unit Tests")
class AuthServiceTest {

    @InjectMocks
    private AuthService authService;

    @Mock
    private UserRepository userRepository;

    @Test
    @DisplayName("Login thành công với email và password hợp lệ")
    void loginSuccess() {
        // Given → When → Then
    }
}
```

---

## ✅ TRẠNG THÁI HIỆN TẠI CỦA HỆ THỐNG

| Service | Test Profile | Đánh giá |
|:---|:---|:---|
| auth-service | `application-test.properties` + `@ActiveProfiles("test")` | ✅ Chuẩn |
| affiliate-service | `application-test.properties` + `@ActiveProfiles("test")` | ✅ Chuẩn |
| product-service | Unit Test (Mockito) — không cần profile | ✅ Chuẩn |
| user-service | Chưa có Integration Test | ⚠️ Cần bổ sung |
| notification-service | Chưa có test | ⚠️ Cần bổ sung |

---

*Tài liệu này là kim chỉ nam cho toàn bộ đội ngũ phát triển DealWear Platform.*
