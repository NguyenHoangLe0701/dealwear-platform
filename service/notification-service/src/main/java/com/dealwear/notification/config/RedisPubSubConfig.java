package com.dealwear.notification.config;

import com.dealwear.notification.kafka.EmailRetryConsumer;
import com.dealwear.notification.kafka.NotificationConsumer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.PatternTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.data.redis.listener.adapter.MessageListenerAdapter;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;

@Configuration
public class RedisPubSubConfig {

    @Bean
    public GenericJackson2JsonRedisSerializer genericJackson2JsonRedisSerializer(ObjectMapper objectMapper) {
        ObjectMapper om = objectMapper.copy();
        om.registerModule(new JavaTimeModule());
        om.activateDefaultTyping(om.getPolymorphicTypeValidator(), ObjectMapper.DefaultTyping.NON_FINAL, com.fasterxml.jackson.annotation.JsonTypeInfo.As.PROPERTY);
        return new GenericJackson2JsonRedisSerializer(om);
    }

    @Bean
    public RedisMessageListenerContainer container(RedisConnectionFactory connectionFactory,
                                                   MessageListenerAdapter notificationAdapter,
                                                   MessageListenerAdapter emailRetryAdapter) {
        RedisMessageListenerContainer container = new RedisMessageListenerContainer();
        container.setConnectionFactory(connectionFactory);
        
        container.addMessageListener(notificationAdapter, new PatternTopic("notification-topic"));
        container.addMessageListener(emailRetryAdapter, new PatternTopic("email-retry-events"));
        
        return container;
    }

    @Bean
    public MessageListenerAdapter notificationAdapter(NotificationConsumer receiver, GenericJackson2JsonRedisSerializer serializer) {
        MessageListenerAdapter adapter = new MessageListenerAdapter(receiver, "consume");
        adapter.setSerializer(serializer);
        return adapter;
    }

    @Bean
    public MessageListenerAdapter emailRetryAdapter(EmailRetryConsumer receiver, GenericJackson2JsonRedisSerializer serializer) {
        MessageListenerAdapter adapter = new MessageListenerAdapter(receiver, "consumeRetryEvent");
        adapter.setSerializer(serializer);
        return adapter;
    }
}
