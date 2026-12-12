package com.sampath.pos.controller;

import com.sampath.pos.dto.Requests.StoreRequest;
import com.sampath.pos.dto.Requests.StoreStatusRequest;
import com.sampath.pos.entity.Store;
import com.sampath.pos.service.StoreService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class StoreController {

    private final StoreService storeService;

    @GetMapping("/api/stores/my")
    public Store myStore() {
        return storeService.getMyStore();
    }

    @PutMapping("/api/stores/my")
    @PreAuthorize("hasAuthority('ROLE_STORE_ADMIN')")
    public Store updateMyStore(@Valid @RequestBody StoreRequest req) {
        return storeService.updateMyStore(req);
    }

    // ---- platform admin (path secured in SecurityConfig) ----

    @GetMapping("/api/admin/stores")
    public List<Store> allStores() {
        return storeService.getAll();
    }

    @PatchMapping("/api/admin/stores/{id}/status")
    public Store changeStatus(@PathVariable Long id, @Valid @RequestBody StoreStatusRequest req) {
        return storeService.changeStatus(id, req.status());
    }
}
