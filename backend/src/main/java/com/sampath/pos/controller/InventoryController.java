package com.sampath.pos.controller;

import com.sampath.pos.dto.Requests.InventoryRequest;
import com.sampath.pos.entity.Inventory;
import com.sampath.pos.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping("/branch/{branchId}")
    public List<Inventory> byBranch(@PathVariable Long branchId) {
        return inventoryService.getByBranch(branchId);
    }

    @GetMapping("/branch/{branchId}/low-stock")
    public List<Inventory> lowStock(@PathVariable Long branchId,
                                    @RequestParam(defaultValue = "10") int threshold) {
        return inventoryService.getLowStock(branchId, threshold);
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_STORE_ADMIN','ROLE_BRANCH_MANAGER')")
    public Inventory upsert(@Valid @RequestBody InventoryRequest req) {
        return inventoryService.upsert(req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_STORE_ADMIN','ROLE_BRANCH_MANAGER')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        inventoryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
