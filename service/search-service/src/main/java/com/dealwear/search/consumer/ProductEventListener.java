package com.dealwear.search.consumer;

import com.dealwear.common_lib.event.ProductEvent;
import com.dealwear.search.model.ProductIndex;
import com.dealwear.search.repository.ProductSearchRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class ProductEventListener {

    private final ProductSearchRepository repository;

    @KafkaListener(topics = "product-events", groupId = "search-service-group")
    public void handleProductEvent(ProductEvent event) {
        log.info("Received product event: {} for product ID: {}", event.getEventType(), event.getId());

        if ("DELETE".equalsIgnoreCase(event.getEventType())) {
            repository.deleteById(event.getId());
            log.info("Deleted product from index: {}", event.getId());
        } else {
            // CREATE or UPDATE
            ProductIndex index = ProductIndex.builder()
                    .id(event.getId())
                    .name(event.getName())
                    .description(event.getDescription())
                    .price(event.getPrice())
                    .category(event.getCategory())
                    .brand(event.getBrand())
                    .tags(event.getTags())
                    .stock(event.getStock())
                    .rating(event.getRating())
                    .imageUrl(event.getImageUrl())
                    .build();
            
            repository.save(index);
            log.info("Indexed/Updated product: {}", event.getId());
        }
    }
}
