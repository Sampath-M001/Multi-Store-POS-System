package com.sampath.pos.repository;

import com.sampath.pos.entity.ShiftReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ShiftReportRepository extends JpaRepository<ShiftReport, Long> {
    Optional<ShiftReport> findFirstByCashierIdAndShiftEndIsNullOrderByShiftStartDesc(Long cashierId);
    List<ShiftReport> findByBranchIdOrderByShiftStartDesc(Long branchId);
    List<ShiftReport> findByCashierIdOrderByShiftStartDesc(Long cashierId);
}
