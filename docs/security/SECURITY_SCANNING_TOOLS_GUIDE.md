# 🛡️ Security Scanning Tools — DealWear Platform

> **Phiên bản**: 1.0  
> **Ngày tạo**: 2026-08-02  
> **Mục tiêu**: Hướng dẫn sử dụng các công cụ quét bảo mật chuyên sâu (security hardening) để phát hiện lỗ hổng thực sự trong source code, dependencies và ứng dụng đang chạy.

---

## 📋 Tổng quan 4 tầng quét bảo mật

| Tầng | Phương pháp | Quét cái gì | Khi nào chạy |
|------|-------------|-------------|--------------|
| **SAST** | Phân tích mã nguồn tĩnh | Pattern nguy hiểm trong code (hardcoded secret, SQL injection, XSS) | Mỗi lần push code / PR |
| **DAST** | Tấn công thử app đang chạy | CSRF bypass, token leak, header spoofing, injection | Trước khi release / định kỳ |
| **SCA** | Quét thư viện phụ thuộc | CVE trong dependencies (Spring Boot, React, npm packages) | Mỗi lần push / hàng tuần |
| **Secret Scanning** | Quét git history | API key, password, JWT secret bị commit vào repo | Mỗi lần push / trước deploy |

---

## 1. 🔍 SAST — Static Application Security Testing

> Quét source code **trước khi chạy**, tìm pattern code nguy hiểm.

### 1.1 SonarCloud / SonarQube

| Thông tin | Chi tiết |
|-----------|---------|
| **Website** | https://sonarcloud.io / https://www.sonarqube.org |
| **Ngôn ngữ** | Java, JavaScript, TypeScript, CSS, HTML |
| **Chi phí** | ✅ Miễn phí cho open source / Self-hosted Community Edition |
| **Tích hợp** | GitHub Actions, GitLab CI, Jenkins |

**Cách sử dụng cho DealWear:**

DealWear đã tích hợp SonarCloud. Để bật quét Security Hotspots:

1. Vào SonarCloud Dashboard → Project Settings → Quality Gate
2. Bật **Security Hotspots** và **Vulnerabilities** trong Quality Gate
3. Review tab **Security Hotspots** sau mỗi lần scan

**Ví dụ phát hiện được:**
- Hardcoded credentials (`dealwear-local-dev-jwt-secret-key-123456`)
- CSRF disabled without justification
- Insecure cookie settings

---

### 1.2 Semgrep

| Thông tin | Chi tiết |
|-----------|---------|
| **Website** | https://semgrep.dev |
| **Ngôn ngữ** | Java, JavaScript, TypeScript, Python, Go, và 30+ ngôn ngữ khác |
| **Chi phí** | ✅ Miễn phí (CLI + Community rules) |
| **Đặc điểm** | Rule-based, viết custom rule cực dễ, quét nhanh |

**Cài đặt:**

```bash
# Cài Semgrep CLI
pip install semgrep

# Hoặc dùng Docker
docker run --rm -v "${PWD}:/src" returntocorp/semgrep semgrep --config auto /src
```

**Chạy quét toàn bộ project:**

```bash
# Quét với bộ rule mặc định (OWASP Top 10)
semgrep --config auto .

# Quét chỉ Java backend
semgrep --config "p/java" service/

# Quét chỉ React frontend
semgrep --config "p/react" frontend/

# Quét security-focused rules
semgrep --config "p/security-audit" .

# Xuất report JSON
semgrep --config auto --json --output semgrep-report.json .
```

**Custom rule ví dụ — Tìm JWT fallback pattern:**

```yaml
# File: .semgrep/jwt-fallback.yml
rules:
  - id: jwt-hardcoded-fallback
    patterns:
      - pattern: |
          if ($SECRET.isEmpty()) {
              $SECRET = Base64.getEncoder().encodeToString("...".getBytes());
          }
    message: "JWT secret has hardcoded fallback — must fail-fast in production"
    severity: ERROR
    languages: [java]
```

```bash
# Chạy custom rule
semgrep --config .semgrep/jwt-fallback.yml service/ gateway/
```

**Tích hợp GitHub Actions:**

```yaml
# .github/workflows/semgrep.yml
name: Semgrep Security Scan
on: [push, pull_request]
jobs:
  semgrep:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: returntocorp/semgrep-action@v1
        with:
          config: >-
            p/security-audit
            p/java
            p/react
```

---

### 1.3 SpotBugs + Find Security Bugs

| Thông tin | Chi tiết |
|-----------|---------|
| **Website** | https://spotbugs.github.io / https://find-sec-bugs.github.io |
| **Ngôn ngữ** | Java |
| **Chi phí** | ✅ Miễn phí |
| **Đặc điểm** | Plugin Maven, phân tích bytecode, tìm SQL injection, XSS, crypto issues |

**Thêm vào `pom.xml`:**

```xml
<plugin>
    <groupId>com.github.spotbugs</groupId>
    <artifactId>spotbugs-maven-plugin</artifactId>
    <version>4.8.6.6</version>
    <configuration>
        <plugins>
            <plugin>
                <groupId>com.h3xstream.findsecbugs</groupId>
                <artifactId>findsecbugs-plugin</artifactId>
                <version>1.13.0</version>
            </plugin>
        </plugins>
        <effort>Max</effort>
        <threshold>Low</threshold>
    </configuration>
</plugin>
```

**Chạy quét:**

```bash
# Quét từng service
cd service/auth-service && mvn spotbugs:check
cd gateway && mvn spotbugs:check

# Xem report HTML
mvn spotbugs:gui
```

---

### 1.4 CodeQL (GitHub Advanced Security)

| Thông tin | Chi tiết |
|-----------|---------|
| **Website** | https://codeql.github.com |
| **Ngôn ngữ** | Java, JavaScript, TypeScript, Python |
| **Chi phí** | ✅ Miễn phí cho public repo / GitHub Enterprise |
| **Đặc điểm** | Phân tích data flow cực sâu, tìm vulnerability chains |

**Tích hợp GitHub Actions:**

```yaml
# .github/workflows/codeql.yml
name: CodeQL Analysis
on: [push, pull_request]
jobs:
  analyze:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        language: ['java', 'javascript']
    steps:
      - uses: actions/checkout@v4
      - uses: github/codeql-action/init@v3
        with:
          languages: ${{ matrix.language }}
      - uses: github/codeql-action/autobuild@v3
      - uses: github/codeql-action/analyze@v3
```

---

## 2. 🌐 DAST — Dynamic Application Security Testing

> Tấn công thử ứng dụng **đang chạy** như một hacker thật sự.

### 2.1 OWASP ZAP (Zed Attack Proxy)

| Thông tin | Chi tiết |
|-----------|---------|
| **Website** | https://www.zaproxy.org |
| **Chi phí** | ✅ Miễn phí hoàn toàn |
| **Đặc điểm** | Automated scanner + Manual testing proxy, OWASP Top 10 coverage |

**Cài đặt:**

```bash
# Download từ website hoặc dùng Docker
docker pull ghcr.io/zaproxy/zaproxy:stable
```

**Quét tự động DealWear Gateway:**

```bash
# Baseline scan (nhanh, ~5 phút)
docker run -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py \
  -t http://host.docker.internal:8080

# Full scan (sâu, ~30-60 phút)
docker run -t ghcr.io/zaproxy/zaproxy:stable zap-full-scan.py \
  -t http://host.docker.internal:8080

# API scan (quét REST API)
docker run -t ghcr.io/zaproxy/zaproxy:stable zap-api-scan.py \
  -t http://host.docker.internal:8080/v3/api-docs \
  -f openapi
```

**Ví dụ phát hiện được:**
- Token lộ trong redirect URL (TASK-002)
- CSRF token missing trên form endpoints
- Security headers thiếu (X-Content-Type-Options, X-Frame-Options)
- Cookie thiếu Secure/HttpOnly flag

**Tích hợp GitHub Actions:**

```yaml
# .github/workflows/zap-scan.yml
name: OWASP ZAP Scan
on:
  schedule:
    - cron: '0 2 * * 1'  # Mỗi thứ Hai lúc 2:00 AM
jobs:
  zap-scan:
    runs-on: ubuntu-latest
    steps:
      - name: ZAP Baseline Scan
        uses: zaproxy/action-baseline@v0.12.0
        with:
          target: 'https://staging.dealwear.vn'
          rules_file_name: '.zap/rules.tsv'
```

---

### 2.2 Burp Suite Community Edition

| Thông tin | Chi tiết |
|-----------|---------|
| **Website** | https://portswigger.net/burp/communitydownload |
| **Chi phí** | ✅ Miễn phí (Community) / 💰 $449/năm (Professional) |
| **Đặc điểm** | Proxy intercept, chỉnh sửa request thủ công, test header spoofing |

**Use case cho DealWear:**

1. **Test TASK-003 (Header spoofing):**
   - Mở Burp Proxy → Intercept request đến crawler
   - Thêm header `X-User-Role: ROLE_ADMIN`
   - Xem crawler có cho phép không (bypass Gateway)

2. **Test TASK-002 (Token leak):**
   - Bật Proxy → Đăng nhập Google OAuth2
   - Kiểm tra redirect URL có chứa `?token=` không
   - Kiểm tra Referer header có gửi token cho third-party không

---

### 2.3 Nikto

| Thông tin | Chi tiết |
|-----------|---------|
| **Website** | https://cirt.net/Nikto2 |
| **Chi phí** | ✅ Miễn phí |
| **Đặc điểm** | Quét web server misconfiguration, outdated software, dangerous files |

```bash
# Quét Gateway
nikto -h http://localhost:8080

# Quét với SSL
nikto -h https://dealwear.vn -ssl
```

---

## 3. 📦 SCA — Software Composition Analysis

> Quét thư viện phụ thuộc (dependencies) để tìm CVE đã biết.

### 3.1 npm audit (Frontend)

```bash
# Quét dependencies
cd frontend/my-app
npm audit

# Xem chi tiết
npm audit --json

# Tự động fix (nếu có thể)
npm audit fix

# Fix cả breaking changes
npm audit fix --force
```

---

### 3.2 OWASP Dependency-Check (Backend Java)

| Thông tin | Chi tiết |
|-----------|---------|
| **Website** | https://owasp.org/www-project-dependency-check |
| **Chi phí** | ✅ Miễn phí |
| **Đặc điểm** | Plugin Maven/Gradle, quét tất cả JAR files, so sánh NVD database |

**Thêm vào `pom.xml` (parent hoặc từng module):**

```xml
<plugin>
    <groupId>org.owasp</groupId>
    <artifactId>dependency-check-maven</artifactId>
    <version>10.0.4</version>
    <configuration>
        <failBuildOnCVSS>7</failBuildOnCVSS>
        <formats>
            <format>HTML</format>
            <format>JSON</format>
        </formats>
    </configuration>
</plugin>
```

**Chạy quét:**

```bash
# Quét từng service
cd service/auth-service && mvn dependency-check:check
cd gateway && mvn dependency-check:check

# Quét toàn bộ project từ root
mvn org.owasp:dependency-check-maven:aggregate

# Report HTML tại: target/dependency-check-report.html
```

---

### 3.3 Snyk

| Thông tin | Chi tiết |
|-----------|---------|
| **Website** | https://snyk.io |
| **Chi phí** | ✅ Miễn phí (200 test/tháng) |
| **Đặc điểm** | Quét cả Maven + npm, có fix tự động, tích hợp GitHub |

```bash
# Cài Snyk CLI
npm install -g snyk

# Đăng nhập
snyk auth

# Quét frontend
cd frontend/my-app && snyk test

# Quét backend
cd service/auth-service && snyk test --all-projects

# Monitor liên tục (gửi alert khi có CVE mới)
snyk monitor
```

---

### 3.4 GitHub Dependabot

**Tạo file `.github/dependabot.yml`:**

```yaml
version: 2
updates:
  # Frontend npm
  - package-ecosystem: "npm"
    directory: "/frontend/my-app"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 10

  # Backend Maven
  - package-ecosystem: "maven"
    directory: "/service/auth-service"
    schedule:
      interval: "weekly"
  - package-ecosystem: "maven"
    directory: "/gateway"
    schedule:
      interval: "weekly"
  - package-ecosystem: "maven"
    directory: "/service/product-service"
    schedule:
      interval: "weekly"
  - package-ecosystem: "maven"
    directory: "/service/admin-server"
    schedule:
      interval: "weekly"

  # GitHub Actions
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
```

---

## 4. 🔑 Secret Scanning — Tìm secret bị lộ trong code

### 4.1 Gitleaks

| Thông tin | Chi tiết |
|-----------|---------|
| **Website** | https://github.com/gitleaks/gitleaks |
| **Chi phí** | ✅ Miễn phí |
| **Đặc điểm** | Quét toàn bộ git history, tìm API key, password, JWT secret |

**Cài đặt:**

```bash
# Windows (Scoop)
scoop install gitleaks

# macOS (Homebrew)
brew install gitleaks

# Docker
docker pull ghcr.io/gitleaks/gitleaks:latest
```

**Chạy quét:**

```bash
# Quét thư mục hiện tại
gitleaks detect --source . --report-path gitleaks-report.json

# Quét toàn bộ git history (tìm secret đã bị commit rồi xóa)
gitleaks detect --source . --log-opts="--all" --report-path gitleaks-full-report.json

# Quét chỉ những commit chưa push
gitleaks protect --source . --staged

# Verbose output
gitleaks detect --source . -v
```

**Tích hợp pre-commit hook (chặn commit chứa secret):**

```bash
# Tạo file .git/hooks/pre-commit
#!/bin/sh
gitleaks protect --source . --staged --verbose
```

**Tích hợp GitHub Actions:**

```yaml
# .github/workflows/gitleaks.yml
name: Gitleaks Secret Scan
on: [push, pull_request]
jobs:
  gitleaks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

**Ví dụ phát hiện được trong DealWear:**
- `dealwear-local-dev-jwt-secret-key-123456` (TASK-001)
- Database credentials trong `.env` files
- Google OAuth client secret nếu bị commit

---

### 4.2 TruffleHog

| Thông tin | Chi tiết |
|-----------|---------|
| **Website** | https://github.com/trufflesecurity/trufflehog |
| **Chi phí** | ✅ Miễn phí |
| **Đặc điểm** | Quét entropy cao + regex, tìm secret trong git, S3, Slack |

```bash
# Cài đặt
pip install trufflehog

# Quét git repo
trufflehog git file://. --only-verified

# Quét GitHub remote
trufflehog github --repo https://github.com/NguyenHoangLe0701/dealwear-platform
```

---

## 🚀 Bộ công cụ tối thiểu khuyến nghị cho DealWear

| Ưu tiên | Tầng | Công cụ | Phát hiện được | Setup |
|---------|------|---------|---------------|-------|
| 🥇 | Secret | **Gitleaks** | Hardcoded secret, API key trong git history | 5 phút |
| 🥈 | SAST | **Semgrep** | JWT fallback, header trust, injection patterns | 10 phút |
| 🥉 | SCA | **npm audit** + **Dependency-Check** | CVE trong Spring Boot, React libs | 5 phút |
| 4 | DAST | **OWASP ZAP** | Token leak, CSRF bypass, missing headers | 15 phút |
| 5 | CI/CD | **SonarCloud** (đã có) | Tổng hợp code smell + security hotspot | Đã setup |
| 6 | CI/CD | **GitHub Dependabot** | Auto-PR khi dependency có CVE mới | 5 phút |

---

## 📊 So sánh: AI Scan vs. Tool Scan

| Tiêu chí | AI (Copilot/ChatGPT) | Công cụ chuyên dụng |
|----------|----------------------|---------------------|
| **Tốc độ** | Chậm (phải đọc từng file) | Nhanh (quét cả project trong giây) |
| **Độ chính xác** | ⚠️ Hay false positive (VD: TASK-004 báo sai) | ✅ Ít false positive hơn (rule-based) |
| **Độ sâu** | Hiểu context tốt, đề xuất fix | Tìm pattern, không hiểu business logic |
| **Git history** | Không quét được | ✅ Tìm secret đã bị commit rồi xóa |
| **Runtime test** | Không thể | ✅ DAST tấn công app thật |
| **Custom rule** | Không có | ✅ Viết rule riêng cho project |
| **Tự động CI/CD** | Không | ✅ Chạy tự động mỗi push |

**Kết luận**: Dùng **AI để review + đề xuất**, dùng **công cụ để quét tự động + enforce** trong CI/CD pipeline. Kết hợp cả hai cho kết quả tốt nhất.

---

## 📁 Cấu trúc file cấu hình khuyến nghị

```
dealwear-platform/
├── .github/
│   ├── dependabot.yml          # Auto-update dependencies
│   └── workflows/
│       ├── semgrep.yml          # SAST scan
│       ├── gitleaks.yml         # Secret scan
│       ├── codeql.yml           # Deep SAST (GitHub)
│       └── zap-scan.yml         # DAST scan (staging)
├── .semgrep/
│   └── custom-rules.yml        # Custom Semgrep rules
├── .gitleaks.toml               # Gitleaks config (allowlist)
└── docs/
    └── security/
        └── SECURITY_SCANNING_TOOLS_GUIDE.md  ← (file này)
```
