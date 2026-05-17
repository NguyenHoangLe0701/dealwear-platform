package com.dealwear.notification.repository;

import com.dealwear.notification.entity.FailedEmail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FailedEmailRepository extends JpaRepository<FailedEmail, Long> {
    List<FailedEmail> findByRetryCountLessThan(int maxRetries);
}
