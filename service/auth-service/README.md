# Auth Service

Authentication and JWT Service for the DealWear Platform.

## Overview

The Auth Service handles all authentication-related operations including:
- User login/logout
- JWT token generation and validation
- Token refresh
- Password hashing and verification

## Features

✅ **Authentication**: Login and logout functionality  
✅ **JWT Tokens**: Generation and validation of access tokens  
✅ **Token Refresh**: Refresh expired tokens  
✅ **Password Security**: Secure password hashing and verification  
✅ **Error Handling**: Comprehensive error handling with custom exceptions  
✅ **API Documentation**: Swagger/OpenAPI documentation  

## Project Structure

```
auth-service/
├── src/
│   ├── main/
│   │   ├── java/com/dealwear/auth_service/
│   │   │   ├── AuthServiceApplication.java
│   │   │   ├── config/              # Configuration classes (OpenAPI, Security, etc.)
│   │   │   ├── controller/          # REST controllers
│   │   │   ├── dto/
│   │   │   │   ├── request/         # Input DTOs
│   │   │   │   └── response/        # Output DTOs
│   │   │   ├── entity/              # JPA entities
│   │   │   ├── exception/           # Exception handling
│   │   │   ├── mapper/              # Entity to DTO mapping
│   │   │   ├── repository/          # JPA repositories
│   │   │   ├── security/            # Security filters and configs
│   │   │   └── service/             # Business logic services
│   │   └── resources/
│   │       └── application.properties
│   └── test/
│       └── java/com/dealwear/auth_service/
├── pom.xml
├── Dockerfile
└── README.md
```

## Dependencies

- Spring Boot 3.1.0
- Spring Security
- Spring Data JPA
- MySQL Connector
- JJWT (JSON Web Token)
- Lombok
- Springdoc OpenAPI

## Running the Service

### Prerequisites
- Java 21+
- Maven
- MySQL

### Build
```bash
./mvnw clean package
```

### Run
```bash
./mvnw spring-boot:run
```

The service will start on `http://localhost:8081/auth`

### Docker
```bash
docker build -t dealwear/auth-service .
docker run -p 8081:8081 dealwear/auth-service
```

## API Documentation

Once the service is running, access the Swagger UI at:
```
http://localhost:8081/auth/swagger-ui.html
```

## Configuration

Update `application.properties` for:
- Database connection
- JWT secret and expiration time
- Server port
- Logging levels

## Database

The service uses MySQL for persistence. Ensure your database is configured in `application.properties`.

---

**Author**: DealWear Team  
**Version**: 1.0.0
