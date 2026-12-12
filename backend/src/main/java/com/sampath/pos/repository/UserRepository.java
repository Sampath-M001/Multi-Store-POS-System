package com.sampath.pos.repository;

import com.sampath.pos.entity.User;
import com.sampath.pos.enums.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByStoreIdAndRoleIn(Long storeId, List<UserRole> roles);
    List<User> findByBranchId(Long branchId);
}
