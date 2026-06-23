package com.dealwear.auth_service.config;

import com.dealwear.auth_service.listener.UserEventListener;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.PatternTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.data.redis.listener.adapter.MessageListenerAdapter;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;

@Configuration
public class RedisPubSubConfig {

    @Bean
    public RedisMessageListenerContainer container(RedisConnectionFactory connectionFactory,
                                                   MessageListenerAdapter userEventListenerAdapter) {
        RedisMessageListenerContainer container = new RedisMessageListenerContainer();
        container.setConnectionFactory(connectionFactory);
        container.addMessageListener(userEventListenerAdapter, new PatternTopic("user-events"));
        return container;
    }

    @Bean
    public MessageListenerAdapter userEventListenerAdapter(UserEventListener receiver) {
        MessageListenerAdapter adapter = new MessageListenerAdapter(receiver, "handleUserEvent");
        adapter.setSerializer(new GenericJackson2JsonRedisSerializer());
        return adapter;
    }
}
