package com.sampath.pos.service;

import com.sampath.pos.entity.Branch;
import com.sampath.pos.entity.Store;
import com.sampath.pos.entity.User;
import com.sampath.pos.enums.UserRole;
import com.sampath.pos.exception.ApiException;
import com.sampath.pos.repository.BranchRepository;
import com.sampath.pos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

/**
 * Multi-tenancy helper: every request is scoped to the logged-in user's store,
 * and managers / cashiers are further limited to their own branch.
 */
@Service
@RequiredArgsConstructor
public class CurrentUserService {

    private final UserRepository userRepository;
    private final BranchRepository branchRepository;

    public User get() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Not logged in");
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    public Store requireStore() {
        Store store = get().getStore();
        if (store == null) throw ApiException.badRequest("Your account is not linked to a store");
        return store;
    }

    public Long storeId() {
        return requireStore().getId();
    }

    /** Throws 403 unless the current user may see data of this store. */
    public void checkStore(Store store) {
        User user = get();
        if (user.getRole() == UserRole.ROLE_ADMIN) return;
        if (user.getStore() == null || store == null || !user.getStore().getId().equals(store.getId())) {
            throw ApiException.forbidden();
        }
    }

    /** Loads a branch and checks the current user may access it. */
    public Branch checkBranch(Long branchId) {
        Branch branch = branchRepository.findById(branchId)
                .orElseThrow(() -> ApiException.notFound("Branch"));
        User user = get();
        switch (user.getRole()) {
            case ROLE_ADMIN -> { }
            case ROLE_STORE_ADMIN -> checkStore(branch.getStore());
            default -> {
                if (user.getBranch() == null || !user.getBranch().getId().equals(branchId)) {
                    throw ApiException.forbidden();
                }
            }
        }
        return branch;
    }

    /** The branch of a manager / cashier. */
    public Branch requireBranch() {
        Branch branch = get().getBranch();
        if (branch == null) throw ApiException.badRequest("Your account is not assigned to a branch");
        return branch;
    }
}
