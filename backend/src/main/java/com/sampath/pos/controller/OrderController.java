package com.sampath.pos.controller;

import com.sampath.pos.dto.Requests.OrderRequest;
import com.sampath.pos.entity.Order;
import com.sampath.pos.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_CASHIER','ROLE_BRANCH_MANAGER')")
    public Order create(@Valid @RequestBody OrderRequest req) {
        return orderService.create(req);
    }

    @GetMapping("/{id}")
    public Order get(@PathVariable Long id) {
        return orderService.getById(id);
    }

    @GetMapping("/branch/{branchId}")
    public List<Order> byBranch(@PathVariable Long branchId,
                                @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return orderService.getByBranch(branchId, from, to);
    }

    @GetMapping("/my")
    public List<Order> myOrders() {
        return orderService.getMyOrders();
    }
}
