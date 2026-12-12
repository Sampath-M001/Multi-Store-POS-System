package com.sampath.pos.service;

import com.sampath.pos.dto.Requests.StoreRequest;
import com.sampath.pos.entity.Store;
import com.sampath.pos.enums.StoreStatus;
import com.sampath.pos.exception.ApiException;
import com.sampath.pos.repository.StoreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StoreService {

    private final StoreRepository storeRepository;
    private final CurrentUserService currentUser;

    public Store getMyStore() {
        return currentUser.requireStore();
    }

    public Store updateMyStore(StoreRequest req) {
        Store store = currentUser.requireStore();
        store.setName(req.name());
        store.setStoreType(req.storeType());
        store.setDescription(req.description());
        store.setAddress(req.address());
        store.setPhone(req.phone());
        store.setEmail(req.email());
        return storeRepository.save(store);
    }

    // ---- platform admin ----

    public List<Store> getAll() {
        return storeRepository.findAll();
    }

    public Store changeStatus(Long id, StoreStatus status) {
        Store store = storeRepository.findById(id).orElseThrow(() -> ApiException.notFound("Store"));
        store.setStatus(status);
        return storeRepository.save(store);
    }
}
