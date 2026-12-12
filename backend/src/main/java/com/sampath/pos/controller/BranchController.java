package com.sampath.pos.controller;

import com.sampath.pos.dto.Requests.BranchRequest;
import com.sampath.pos.entity.Branch;
import com.sampath.pos.service.BranchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/branches")
@RequiredArgsConstructor
public class BranchController {

    private final BranchService branchService;

    @GetMapping
    public List<Branch> list() {
        return branchService.getMyStoreBranches();
    }

    @GetMapping("/{id}")
    public Branch get(@PathVariable Long id) {
        return branchService.getById(id);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_STORE_ADMIN')")
    public Branch create(@Valid @RequestBody BranchRequest req) {
        return branchService.create(req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_STORE_ADMIN','ROLE_BRANCH_MANAGER')")
    public Branch update(@PathVariable Long id, @Valid @RequestBody BranchRequest req) {
        return branchService.update(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_STORE_ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        branchService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
