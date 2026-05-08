package com.dealwear.product_service.service;

import com.dealwear.common_lib.event.ProductEvent;
import com.dealwear.product_service.entity.Outbox;
import com.dealwear.product_service.entity.Product;
import com.dealwear.product_service.repository.OutboxRepository;
import com.dealwear.product_service.repository.ProductRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Slf4j
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final OutboxRepository outboxRepository;
    private final ObjectMapper objectMapper;

    @Transactional
    public Product createProduct(Product product) {
        log.info("Creating product: {}", product.getName());
        Product savedProduct = productRepository.save(product);

        // Chuẩn bị Event
        ProductEvent event = ProductEvent.builder()
                .id(savedProduct.getId().toString())
                .name(savedProduct.getName())
                .description(savedProduct.getDescription())
                .price(savedProduct.getPrice())
                .category(savedProduct.getCategory())
                .brand(savedProduct.getBrand())
                .eventType("CREATE")
                .build();

        // Lưu vào Outbox trong cùng transaction
        saveToOutbox(event);

        return savedProduct;
    }

    private void saveToOutbox(ProductEvent event) {
        try {
            Outbox outbox = Outbox.builder()
                    .aggregateId(event.getId())
                    .aggregateType("PRODUCT")
                    .eventType(event.getEventType())
                    .payload(objectMapper.writeValueAsString(event))
                    .build();
            
            outboxRepository.save(outbox);
            log.info("Saved event to Outbox for product: {}", event.getId());
        } catch (JsonProcessingException e) {
            log.error("Failed to serialize product event", e);
            throw new RuntimeException("Event serialization error", e);
        }
    }
}
