package com.sampath.pos.controller;

import com.sampath.pos.dto.Requests.CustomerRequest;
import com.sampath.pos.entity.Customer;
import com.sampath.pos.entity.Order;
import com.sampath.pos.service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @GetMapping
    public List<Customer> list(@RequestParam(required = false) String q) {
        return customerService.getAll(q);
    }

    @GetMapping("/{id}/orders")
    public List<Order> orders(@PathVariable Long id) {
        return customerService.getOrders(id);
    }

    @PostMapping
    public Customer create(@Valid @RequestBody CustomerRequest req) {
        return customerService.create(req);
    }

    @PutMapping("/{id}")
    public Customer update(@PathVariable Long id, @Valid @RequestBody CustomerRequest req) {
        return customerService.update(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_STORE_ADMIN','ROLE_BRANCH_MANAGER')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        customerService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
