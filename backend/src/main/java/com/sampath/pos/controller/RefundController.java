package com.sampath.pos.controller;

import com.sampath.pos.dto.Requests.RefundRequest;
import com.sampath.pos.entity.Refund;
import com.sampath.pos.service.RefundService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/refunds")
@RequiredArgsConstructor
public class RefundController {

    private final RefundService refundService;

    @PostMapping
    public Refund create(@Valid @RequestBody RefundRequest req) {
        return refundService.create(req);
    }

    @GetMapping("/branch/{branchId}")
    public List<Refund> byBranch(@PathVariable Long branchId) {
        return refundService.getByBranch(branchId);
    }
}
