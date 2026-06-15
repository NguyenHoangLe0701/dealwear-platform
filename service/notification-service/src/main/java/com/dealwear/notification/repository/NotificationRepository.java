package com.dealwear.notification.repository;

import com.dealwear.notification.model.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {


    boolean existsByEventId(String eventId);

    /**
     * Task 2.2 — Tối ưu từ 2 queries → 1 query có pagination.
     *
     * TRƯỚC (chậm): Gọi DB 2 lần, sort trong Java memory.
     * SAU  (nhanh): 1 query duy nhất dùng IN clause, DB sort + index, có LIMIT.
     *
     * Dùng với Composite B+Tree index: idx_notifications_recipient_created(recipient, created_at DESC)
     */
    @Query("SELECT n FROM Notification n " +
           "WHERE n.recipient IN (:userId, 'ALL_USERS') " +
           "ORDER BY n.createdAt DESC")
    Page<Notification> findUserNotifications(@Param("userId") String userId, Pageable pageable);

    /**
     * Đếm số notification chưa đọc — dùng Partial Index idx_notifications_unread.
     */
    @Query("SELECT COUNT(n) FROM Notification n " +
           "WHERE n.recipient IN (:userId, 'ALL_USERS') AND n.isRead = false")
    long countUnreadByRecipient(@Param("userId") String userId);

    void deleteByRecipient(String recipient);
}
