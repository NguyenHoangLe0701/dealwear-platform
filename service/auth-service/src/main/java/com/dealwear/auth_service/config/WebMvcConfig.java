package com.dealwear.auth_service.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Lấy thư mục gốc của project (nơi chứa thư mục uploads)
        String userDir = System.getProperty("user.dir");
        Path uploadDir = Paths.get(userDir, "uploads", "avatars");
        
        // Map URL /v1/users/public/avatars/** tới thư mục local uploads/avatars/
        // Cần có prefix file:/ (Windows/Linux) để Spring hiểu là thư mục ngoài project
        String resourceLocation = "file:" + uploadDir.toAbsolutePath().toString() + "/";
        
        // Format path for Windows if necessary
        resourceLocation = resourceLocation.replace("\\", "/");

        registry.addResourceHandler("/v1/users/public/avatars/**")
                .addResourceLocations(resourceLocation);
    }
}
