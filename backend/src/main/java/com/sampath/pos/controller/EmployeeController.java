package com.sampath.pos.controller;

import com.sampath.pos.dto.Requests.EmployeeRequest;
import com.sampath.pos.entity.User;
import com.sampath.pos.service.EmployeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
@PreAuthorize("hasAnyAuthority('ROLE_STORE_ADMIN','ROLE_BRANCH_MANAGER')")
public class EmployeeController {

    private final EmployeeService employeeService;

    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_STORE_ADMIN')")
    public List<User> storeEmployees() {
        return employeeService.getStoreEmployees();
    }

    @GetMapping("/branch/{branchId}")
    public List<User> branchEmployees(@PathVariable Long branchId) {
        return employeeService.getBranchEmployees(branchId);
    }

    @PostMapping
    public User create(@Valid @RequestBody EmployeeRequest req) {
        return employeeService.create(req);
    }

    @PutMapping("/{id}")
    public User update(@PathVariable Long id, @Valid @RequestBody EmployeeRequest req) {
        return employeeService.update(id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        employeeService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
