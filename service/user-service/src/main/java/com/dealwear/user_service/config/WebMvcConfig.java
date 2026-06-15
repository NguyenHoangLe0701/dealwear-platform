package com.dealwear.user_service.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String userDir = System.getProperty("user.dir");
        Path uploadDir = Paths.get(userDir, "uploads", "avatars");
        String uploadPath = uploadDir.toFile().getAbsolutePath();
        
        // Cấu hình serve file tĩnh, URL map với /users/public/avatars/** để phù hợp với Gateway
        registry.addResourceHandler("/users/public/avatars/**")
                .addResourceLocations("file:" + uploadPath + "/");
    }
}
