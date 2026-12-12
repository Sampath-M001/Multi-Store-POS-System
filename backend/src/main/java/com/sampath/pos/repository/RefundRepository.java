package com.sampath.pos.repository;

import com.sampath.pos.entity.Refund;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface RefundRepository extends JpaRepository<Refund, Long> {
    List<Refund> findByBranchIdOrderByCreatedAtDesc(Long branchId);
    List<Refund> findByCashierIdAndCreatedAtBetween(Long cashierId, LocalDateTime from, LocalDateTime to);
    List<Refund> findByBranchStoreIdAndCreatedAtBetween(Long storeId, LocalDateTime from, LocalDateTime to);
    boolean existsByOrderId(Long orderId);
}
