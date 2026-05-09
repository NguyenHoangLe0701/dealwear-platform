package com.dealwear.notification.config;

import com.dealwear.notification.handler.RedisNotificationListener;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.PatternTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.data.redis.listener.adapter.MessageListenerAdapter;

/**
 * RedisWebSocketConfig — Cấu hình Redis Pub/Sub để đồng bộ tin nhắn WebSocket
 * giữa các instance của notification-service trong môi trường distributed.
 */
@Configuration
public class RedisWebSocketConfig {

    public static final String NOTIFICATION_CHANNEL = "dealwear:notification:push";

    @Bean
    public RedisMessageListenerContainer redisContainer(RedisConnectionFactory connectionFactory,
                                                        MessageListenerAdapter listenerAdapter) {
        RedisMessageListenerContainer container = new RedisMessageListenerContainer();
        container.setConnectionFactory(connectionFactory);
        container.addMessageListener(listenerAdapter, new PatternTopic(NOTIFICATION_CHANNEL));
        return container;
    }

    @Bean
    public MessageListenerAdapter listenerAdapter(RedisNotificationListener listener) {
        return new MessageListenerAdapter(listener, "onMessage");
    }
}
