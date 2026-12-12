package com.sampath.pos.controller;

import com.sampath.pos.entity.ShiftReport;
import com.sampath.pos.service.ShiftReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shifts")
@RequiredArgsConstructor
public class ShiftReportController {

    private final ShiftReportService shiftService;

    @PostMapping("/start")
    @PreAuthorize("hasAnyAuthority('ROLE_CASHIER','ROLE_BRANCH_MANAGER')")
    public ShiftReport start() {
        return shiftService.start();
    }

    @GetMapping("/current")
    public ResponseEntity<ShiftReport> current() {
        return shiftService.current().map(ResponseEntity::ok).orElse(ResponseEntity.noContent().build());
    }

    @PostMapping("/end")
    public ShiftReport end() {
        return shiftService.end();
    }

    @GetMapping("/my")
    public List<ShiftReport> mine() {
        return shiftService.getMine();
    }

    @GetMapping("/branch/{branchId}")
    public List<ShiftReport> byBranch(@PathVariable Long branchId) {
        return shiftService.getByBranch(branchId);
    }
}
