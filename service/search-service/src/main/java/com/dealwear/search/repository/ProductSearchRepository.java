package com.dealwear.search.repository;

import com.dealwear.search.model.ProductIndex;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductSearchRepository extends ElasticsearchRepository<ProductIndex, String> {
    
    Page<ProductIndex> findByNameContainingOrDescriptionContaining(String name, String description, Pageable pageable);
    
    List<ProductIndex> findByCategory(String category);
    
    List<ProductIndex> findByTagsIn(List<String> tags);
}
