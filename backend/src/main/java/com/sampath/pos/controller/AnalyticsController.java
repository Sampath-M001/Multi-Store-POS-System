package com.sampath.pos.controller;

import com.sampath.pos.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/branch/{branchId}")
    @PreAuthorize("hasAnyAuthority('ROLE_STORE_ADMIN','ROLE_BRANCH_MANAGER')")
    public Map<String, Object> branch(@PathVariable Long branchId) {
        return analyticsService.branchSummary(branchId);
    }

    @GetMapping("/store")
    @PreAuthorize("hasAuthority('ROLE_STORE_ADMIN')")
    public Map<String, Object> store() {
        return analyticsService.storeSummary();
    }
}
