package com.dealwear.user_service.config;

import com.dealwear.user_service.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.annotation.Transactional;

@Configuration
public class MigrationConfig {

    @Bean
    public CommandLineRunner fixVersions(UserRepository userRepository) {
        return new CommandLineRunner() {
            @Override
            @Transactional
            public void run(String... args) throws Exception {
                userRepository.fixNullVersions();
            }
        };
    }
}
