package com.sampath.pos.repository;

import com.sampath.pos.entity.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InventoryRepository extends JpaRepository<Inventory, Long> {
    List<Inventory> findByBranchIdOrderByProductNameAsc(Long branchId);
    List<Inventory> findByBranchIdAndQuantityLessThanEqual(Long branchId, Integer threshold);
    Optional<Inventory> findByBranchIdAndProductId(Long branchId, Long productId);
    void deleteByProductId(Long productId);
}
