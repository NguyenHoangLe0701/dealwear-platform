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

@Configuration
public class RedisPubSubConfig {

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
    public MessageListenerAdapter notificationAdapter(NotificationConsumer receiver) {
        MessageListenerAdapter adapter = new MessageListenerAdapter(receiver, "consume");
        adapter.setSerializer(new GenericJackson2JsonRedisSerializer());
        return adapter;
    }

    @Bean
    public MessageListenerAdapter emailRetryAdapter(EmailRetryConsumer receiver) {
        MessageListenerAdapter adapter = new MessageListenerAdapter(receiver, "consumeRetryEvent");
        adapter.setSerializer(new GenericJackson2JsonRedisSerializer());
        return adapter;
    }
}
