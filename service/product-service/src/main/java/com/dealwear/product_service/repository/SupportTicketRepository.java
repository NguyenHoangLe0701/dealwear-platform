package com.dealwear.product_service.repository;

import com.dealwear.product_service.entity.SupportTicket;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface SupportTicketRepository extends JpaRepository<SupportTicket, String> {

    @Query("SELECT t FROM SupportTicket t WHERE " +
           "(:status IS NULL OR :status = '' OR t.status = :status) AND " +
           "(:isRead IS NULL OR t.isRead = :isRead) AND " +
           "(:search IS NULL OR :search = '' OR " +
           "LOWER(t.customerName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(t.customerEmail) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(t.ticketCode) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(t.topic) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(t.message) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<SupportTicket> findTickets(@Param("status") String status,
                                    @Param("isRead") Boolean isRead,
                                    @Param("search") String search,
                                    Pageable pageable);

    Optional<SupportTicket> findByTicketCode(String ticketCode);

    long countByIsReadFalse();
}
