package com.dealwear.product_service.service;

import com.dealwear.product_service.dto.ModerationResponse;
import com.dealwear.product_service.entity.PartnerShop;
import com.dealwear.product_service.entity.ShopProduct;
import com.dealwear.product_service.exception.ResourceNotFoundException;
import com.dealwear.product_service.repository.ShopProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.BDDMockito.*;

/**
 * Unit Tests cho ModerationService — Nghiệp vụ duyệt/từ chối sản phẩm.
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("ModerationService Unit Tests")
class ModerationServiceTest {

    @InjectMocks
    private ModerationService moderationService;

    @Mock
    private ShopProductRepository shopProductRepository;

    private PartnerShop testShop;
    private ShopProduct testProduct;

    @BeforeEach
    void setUp() {
        testShop = PartnerShop.builder()
                .id(1L)
                .name("DealWear Official")
                .slug("dealwear-official")
                .category("Thời trang")
                .commissionRate(BigDecimal.valueOf(15))
                .discountPercent(BigDecimal.valueOf(5))
                .status("ACTIVE")
                .build();

        testProduct = ShopProduct.builder()
                .id(10L)
                .shop(testShop)
                .name("Áo Thun Oversize Premium")
                .description("Áo thun cotton 100%")
                .shopPrice(BigDecimal.valueOf(250000))
                .dealwearPrice(BigDecimal.valueOf(299000))
                .category("Áo thun")
                .status("PENDING")
                .createdAt(LocalDateTime.now())
                .build();
    }

    // ========================================================
    // APPROVE TESTS
    // ========================================================
    @Nested
    @DisplayName("approveProduct()")
    class ApproveTests {

        @Test
        @DisplayName("Duyệt sản phẩm PENDING → APPROVED thành công")
        void approve_Success() {
            // Given
            given(shopProductRepository.findById(10L)).willReturn(Optional.of(testProduct));
            given(shopProductRepository.save(any(ShopProduct.class))).willAnswer(inv -> inv.getArgument(0));

            // When
            ModerationResponse result = moderationService.approveProduct(10L, "admin-001");

            // Then
            assertThat(result.getProductId()).isEqualTo(10L);
            assertThat(result.getPreviousStatus()).isEqualTo("PENDING");
            assertThat(result.getNewStatus()).isEqualTo("APPROVED");
            assertThat(result.getModeratedBy()).isEqualTo("admin-001");
            assertThat(result.getRejectReason()).isNull();
            assertThat(result.getShopName()).isEqualTo("DealWear Official");
            assertThat(result.getProductName()).isEqualTo("Áo Thun Oversize Premium");

            // Verify entity was updated
            assertThat(testProduct.getStatus()).isEqualTo("APPROVED");
            assertThat(testProduct.getModeratedBy()).isEqualTo("admin-001");
            assertThat(testProduct.getModeratedAt()).isNotNull();
            assertThat(testProduct.getRejectReason()).isNull();
        }

        @Test
        @DisplayName("Duyệt sản phẩm không tồn tại → ném ResourceNotFoundException")
        void approve_ProductNotFound_Throws() {
            // Given
            given(shopProductRepository.findById(999L)).willReturn(Optional.empty());

            // When/Then
            assertThatThrownBy(() -> moderationService.approveProduct(999L, "admin-001"))
                    .isInstanceOf(ResourceNotFoundException.class)
                    .hasMessageContaining("999");
        }

        @Test
        @DisplayName("Duyệt sản phẩm đã REJECTED → vẫn chuyển sang APPROVED")
        void approve_FromRejected_Success() {
            // Given
            testProduct.setStatus("REJECTED");
            testProduct.setRejectReason("Ảnh không rõ");
            given(shopProductRepository.findById(10L)).willReturn(Optional.of(testProduct));
            given(shopProductRepository.save(any(ShopProduct.class))).willAnswer(inv -> inv.getArgument(0));

            // When
            ModerationResponse result = moderationService.approveProduct(10L, "admin-002");

            // Then
            assertThat(result.getPreviousStatus()).isEqualTo("REJECTED");
            assertThat(result.getNewStatus()).isEqualTo("APPROVED");
            assertThat(testProduct.getRejectReason()).isNull(); // cleared
        }
    }

    // ========================================================
    // REJECT TESTS
    // ========================================================
    @Nested
    @DisplayName("rejectProduct()")
    class RejectTests {

        @Test
        @DisplayName("Từ chối sản phẩm PENDING → REJECTED + ghi lý do")
        void reject_Success() {
            // Given
            given(shopProductRepository.findById(10L)).willReturn(Optional.of(testProduct));
            given(shopProductRepository.save(any(ShopProduct.class))).willAnswer(inv -> inv.getArgument(0));

            // When
            ModerationResponse result = moderationService.rejectProduct(10L, "Ảnh sản phẩm mờ, cần chụp lại", "admin-001");

            // Then
            assertThat(result.getNewStatus()).isEqualTo("REJECTED");
            assertThat(result.getRejectReason()).isEqualTo("Ảnh sản phẩm mờ, cần chụp lại");
            assertThat(result.getModeratedBy()).isEqualTo("admin-001");

            // Verify entity
            assertThat(testProduct.getStatus()).isEqualTo("REJECTED");
            assertThat(testProduct.getRejectReason()).isEqualTo("Ảnh sản phẩm mờ, cần chụp lại");
            assertThat(testProduct.getModeratedBy()).isEqualTo("admin-001");
        }

        @Test
        @DisplayName("Từ chối sản phẩm không tồn tại → ném ResourceNotFoundException")
        void reject_ProductNotFound_Throws() {
            // Given
            given(shopProductRepository.findById(999L)).willReturn(Optional.empty());

            // When/Then
            assertThatThrownBy(() -> moderationService.rejectProduct(999L, "Lý do", "admin"))
                    .isInstanceOf(ResourceNotFoundException.class);
        }
    }

    // ========================================================
    // QUERY TESTS
    // ========================================================
    @Nested
    @DisplayName("Query methods")
    class QueryTests {

        @Test
        @DisplayName("Lấy danh sách PENDING products (paginated)")
        void getPendingProducts_ReturnsPaginatedResults() {
            // Given
            Pageable pageable = PageRequest.of(0, 20);
            Page<ShopProduct> page = new PageImpl<>(List.of(testProduct), pageable, 1);
            given(shopProductRepository.findByStatus("PENDING", pageable)).willReturn(page);

            // When
            Page<ShopProduct> result = moderationService.getPendingProducts(pageable);

            // Then
            assertThat(result.getContent()).hasSize(1);
            assertThat(result.getContent().get(0).getName()).isEqualTo("Áo Thun Oversize Premium");
            assertThat(result.getTotalElements()).isEqualTo(1);
        }

        @Test
        @DisplayName("Đếm pending products cho Dashboard widget")
        void countPendingProducts_ReturnsCount() {
            // Given
            given(shopProductRepository.countByStatus("PENDING")).willReturn(42L);

            // When
            long count = moderationService.countPendingProducts();

            // Then
            assertThat(count).isEqualTo(42);
        }

        @Test
        @DisplayName("Lọc products theo status bất kỳ")
        void getProductsByStatus_FiltersCorrectly() {
            // Given
            testProduct.setStatus("APPROVED");
            Pageable pageable = PageRequest.of(0, 20);
            Page<ShopProduct> page = new PageImpl<>(List.of(testProduct), pageable, 1);
            given(shopProductRepository.findByStatus("APPROVED", pageable)).willReturn(page);

            // When
            Page<ShopProduct> result = moderationService.getProductsByStatus("APPROVED", pageable);

            // Then
            assertThat(result.getContent()).hasSize(1);
            assertThat(result.getContent().get(0).getStatus()).isEqualTo("APPROVED");
        }
    }
}
