# So sánh JWT và OAuth2 & Hướng dẫn triển khai

Chào bạn, dựa vào project hiện tại của bạn (`dealwear-platform` với Spring Boot và React), mình sẽ phân tích sự khác biệt giữa JWT và OAuth2, cũng như hướng dẫn chi tiết cách triển khai cho stack công nghệ này.

## 1. So sánh JWT và OAuth2

Nhiều người thường nhầm lẫn giữa JWT và OAuth2, nhưng thực chất chúng giải quyết hai vấn đề khác nhau và thường được sử dụng cùng nhau.

| Tiêu chí | JWT (JSON Web Token) | OAuth2 |
| :--- | :--- | :--- |
| **Bản chất** | Là một **định dạng token** (chuỗi ký tự) chứa thông tin người dùng, được ký điện tử để đảm bảo tính toàn vẹn. | Là một **framework/giao thức** ủy quyền (authorization framework). |
| **Mục đích** | Dùng để truyền tải thông tin an toàn giữa các bên (thường dùng làm session/access token). | Dùng để cấp quyền cho một ứng dụng bên thứ 3 truy cập tài nguyên mà không cần lộ mật khẩu (VD: Đăng nhập bằng Google/Facebook). |
| **Hoạt động** | Stateless. Server không cần lưu trạng thái đăng nhập, chỉ cần verify token. | Có luồng hoạt động phức tạp (Authorization Code, Implicit, Client Credentials...) có thể dùng JWT làm Access Token. |
| **Khi nào dùng** | Xác thực người dùng thông thường trong hệ thống nội bộ (Email/Password). | Tích hợp đăng nhập qua mạng xã hội, hoặc cấp quyền cho app bên thứ 3 truy cập API của bạn. |

> [!NOTE]
> **Tóm lại:** JWT là "tấm thẻ" (Identity/Access) chứa thông tin, còn OAuth2 là "quy trình" để xin cấp quyền từ một bên thứ 3 (như Google) mà không cần hỏi mật khẩu.

---

## 2. Hướng dẫn triển khai JWT (Email & Password)

Đây là cách phổ biến nhất để xác thực người dùng trong hệ thống của bạn bằng chính Database của bạn.

### Bước 1: Backend (Spring Boot) - Cài đặt Dependency
Thêm vào `pom.xml`:
```xml
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.11.5</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.11.5</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.11.5</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>
```

### Bước 2: Backend - Tạo class JwtUtils
Class này chịu trách nhiệm tạo và xác thực JWT token.
```java
@Component
public class JwtUtils {
    private String jwtSecret = "SecretKeyCuaBanNenDeTrongApplicationPropertiesVaDuDai";
    private int jwtExpirationMs = 86400000; // 24 hours

    public String generateJwtToken(Authentication authentication) {
        UserDetailsImpl userPrincipal = (UserDetailsImpl) authentication.getPrincipal();
        return Jwts.builder()
                .setSubject((userPrincipal.getUsername()))
                .setIssuedAt(new Date())
                .setExpiration(new Date((new Date()).getTime() + jwtExpirationMs))
                .signWith(SignatureAlgorithm.HS256, jwtSecret)
                .compact();
    }

    public boolean validateJwtToken(String authToken) {
        try {
            Jwts.parser().setSigningKey(jwtSecret).parseClaimsJws(authToken);
            return true;
        } catch (Exception e) {
            // Log error
        }
        return false;
    }

    public String getUserNameFromJwtToken(String token) {
        return Jwts.parser().setSigningKey(jwtSecret).parseClaimsJws(token).getBody().getSubject();
    }
}
```

### Bước 3: Backend - Tạo JwtAuthFilter
Filter này sẽ chặn mọi request đến hệ thống để kiểm tra xem request đó có chứa Token hợp lệ hay không.
```java
public class JwtAuthFilter extends OncePerRequestFilter {
    @Autowired private JwtUtils jwtUtils;
    @Autowired private UserDetailsServiceImpl userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        try {
            String jwt = parseJwt(request);
            if (jwt != null && jwtUtils.validateJwtToken(jwt)) {
                String username = jwtUtils.getUserNameFromJwtToken(jwt);
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);
                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        userDetails, null, userDetails.getAuthorities());
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
        } catch (Exception e) {
            // Handle error
        }
        filterChain.doFilter(request, response);
    }

    private String parseJwt(HttpServletRequest request) {
        String headerAuth = request.getHeader("Authorization");
        if (StringUtils.hasText(headerAuth) && headerAuth.startsWith("Bearer ")) {
            return headerAuth.substring(7); // Bỏ qua chữ "Bearer "
        }
        return null;
    }
}
```

### Bước 4: Backend - Cấu hình SecurityConfig
Tắt CSRF, thiết lập Stateless Session và cấu hình đường dẫn nào cần bảo mật.
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    @Bean
    public JwtAuthFilter authenticationJwtTokenFilter() {
        return new JwtAuthFilter();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.cors().and().csrf().disable()
            .sessionManagement().sessionCreationPolicy(SessionCreationPolicy.STATELESS).and()
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll() // Cho phép truy cập API đăng nhập/đăng ký
                .anyRequest().authenticated() // Các request khác đều cần token
            );
        http.addFilterBefore(authenticationJwtTokenFilter(), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
```

### Bước 5: Frontend (React) - Đăng nhập và lưu JWT
Trong component đăng nhập của React:
```javascript
const login = async (email, password) => {
    try {
        const response = await axios.post('http://localhost:8080/api/auth/login', { email, password });
        const token = response.data.accessToken;
        
        // Lưu token vào localStorage (hoặc Cookies)
        localStorage.setItem("token", token);
    } catch (error) {
        console.error("Đăng nhập thất bại");
    }
};
```

### Bước 6: Frontend - Gắn Token vào mọi Request (Axios Interceptor)
Để không phải truyền token thủ công trong từng request:
```javascript
import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:8080/api' });

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);
export default api;
```

---

## 3. Hướng dẫn triển khai OAuth2 (Social Login: Google)

Đây là quy trình cho phép người dùng đăng nhập bằng tài khoản Google.

### Bước 1: Lấy thông tin Credentials từ Google
1. Vào [Google Cloud Console](https://console.cloud.google.com/).
2. Tạo Project -> APIs & Services -> Credentials.
3. Tạo **OAuth 2.0 Client IDs**. 
4. Cấu hình **Authorized redirect URIs**: `http://localhost:8080/login/oauth2/code/google`
5. Lấy `Client ID` và `Client Secret`.

### Bước 2: Backend - Cài Dependency
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-oauth2-client</artifactId>
</dependency>
```

### Bước 3: Backend - Cấu hình `application.yml`
```yaml
spring:
  security:
    oauth2:
      client:
        registration:
          google:
            client-id: YOUR_GOOGLE_CLIENT_ID
            client-secret: YOUR_GOOGLE_CLIENT_SECRET
            scope:
              - email
              - profile
```

### Bước 4: Backend - Cập nhật SecurityConfig cho OAuth2
Thêm cấu hình `oauth2Login` vào chuỗi bảo mật.
```java
@Bean
public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http.cors().and().csrf().disable()
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/auth/**", "/login/**").permitAll()
            .anyRequest().authenticated()
        )
        // Thêm cấu hình OAuth2
        .oauth2Login(oauth2 -> oauth2
            .successHandler(oAuth2AuthenticationSuccessHandler) // Xử lý sau khi Google trả về thành công
        );
    return http.build();
}
```

### Bước 5: Backend - Xử lý khi OAuth2 thành công
Sau khi user đăng nhập trên Google xong, Google sẽ gọi về backend. Ta cần bắt event này, tạo tài khoản trong Database (nếu chưa có) và phát hành JWT Token.
```java
@Component
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {
    @Autowired private JwtUtils jwtUtils;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException, ServletException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User.getAttribute("email");
        
        // TODO: Logic lưu user vào Database nếu chưa tồn tại
        
        // 1. Sinh JWT Token từ email
        String token = jwtUtils.generateJwtTokenFromEmail(email); 

        // 2. Chuyển hướng người dùng về Frontend và đính kèm Token trên URL
        String targetUrl = "http://localhost:3000/oauth2/redirect?token=" + token;
        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}
```

### Bước 6: Frontend (React) - Nút Login Google & Bắt Redirect
Ở trang Login (React), thêm nút điều hướng trực tiếp tới Endpoint của Spring Boot:
```jsx
const handleGoogleLogin = () => {
    // Gọi thẳng URL của backend thay vì dùng thư viện của Google ở Frontend
    window.location.href = "http://localhost:8080/oauth2/authorization/google";
};

return <button onClick={handleGoogleLogin}>Đăng nhập bằng Google</button>;
```

Tạo một trang/Component ẩn để bắt Token từ URL (khi backend redirect về):
```jsx
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const OAuth2RedirectHandler = () => {
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        // Lấy Token từ tham số URL (?token=xxxxx)
        const token = new URLSearchParams(location.search).get('token');
        if (token) {
            localStorage.setItem('token', token);
            navigate('/'); // Đăng nhập thành công, chuyển hướng về trang chủ
        } else {
            navigate('/login?error=oauth2_failed');
        }
    }, [location, navigate]);

    return <div>Đang xử lý đăng nhập...</div>;
};
export default OAuth2RedirectHandler;
```

---

## 4. Tổng Kết & Lời Khuyên cho Dealwear Platform

> [!TIP]
> **Best Practice:** Bạn **NÊN KẾT HỢP** cả hai công nghệ này với nhau!
> 
> 1. Dùng **JWT** làm cơ chế xác thực cốt lõi cho mọi API.
> 2. Cung cấp chức năng Đăng nhập thường (Email/Password) -> Trả về JWT.
> 3. Cung cấp chức năng **OAuth2** (Đăng nhập Google) -> Sau khi xác thực xong qua Google, Backend sẽ tự động tạo một tài khoản (nếu chưa có), sau đó sinh ra **JWT** và gửi về cho Frontend. Lúc này, React Frontend chỉ cần lưu và sử dụng JWT giống hệt như trường hợp 2.

Nếu bạn cần mình áp dụng logic này trực tiếp vào source code của `dealwear-platform` (sửa `pom.xml`, tạo các file `.java`, chỉnh sửa `React`), hãy báo mình nhé, mình sẽ thực hiện viết code và tinh chỉnh trên chính file cấu hình của bạn!
