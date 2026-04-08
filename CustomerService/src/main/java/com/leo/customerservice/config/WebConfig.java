package com.leo.customerservice.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    /**
     * Serve ảnh upload qua /avatars/**
     * Map tới thư mục uploads/avatars/ trên filesystem
     */
//    @Override
//    public void addResourceHandlers(ResourceHandlerRegistry registry) {
//        String uploadPath = Paths.get("uploads/avatars/").toAbsolutePath().toUri().toString();
//        registry.addResourceHandler("/avatars/**")
//                .addResourceLocations(uploadPath);
//    }
}
