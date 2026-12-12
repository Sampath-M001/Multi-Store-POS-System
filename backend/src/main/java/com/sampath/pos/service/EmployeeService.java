package com.sampath.pos.service;

import com.sampath.pos.dto.Requests.EmployeeRequest;
import com.sampath.pos.entity.Branch;
import com.sampath.pos.entity.User;
import com.sampath.pos.enums.UserRole;
import com.sampath.pos.exception.ApiException;
import com.sampath.pos.repository.BranchRepository;
import com.sampath.pos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Store admins can add branch managers and cashiers to any branch of their store.
 * Branch managers can only add cashiers to their own branch.
 */
@Service
@RequiredArgsConstructor
public class EmployeeService {

    private static final List<UserRole> STAFF_ROLES = List.of(UserRole.ROLE_BRANCH_MANAGER, UserRole.ROLE_CASHIER);

    private final UserRepository userRepository;
    private final BranchRepository branchRepository;
    private final PasswordEncoder passwordEncoder;
    private final CurrentUserService currentUser;

    public List<User> getStoreEmployees() {
        return userRepository.findByStoreIdAndRoleIn(currentUser.storeId(), STAFF_ROLES);
    }

    public List<User> getBranchEmployees(Long branchId) {
        currentUser.checkBranch(branchId);
        return userRepository.findByBranchId(branchId);
    }

    @Transactional
    public User create(EmployeeRequest req) {
        if (userRepository.existsByEmail(req.email().toLowerCase())) {
            throw ApiException.badRequest("Email is already registered");
        }
        if (req.password() == null || req.password().length() < 6) {
            throw ApiException.badRequest("Password must be at least 6 characters");
        }
        User emp = User.builder()
                .email(req.email().toLowerCase())
                .password(passwordEncoder.encode(req.password()))
                .store(currentUser.requireStore())
                .build();
        apply(emp, req);
        return userRepository.save(emp);
    }

    @Transactional
    public User update(Long id, EmployeeRequest req) {
        User emp = load(id);
        if (req.password() != null && !req.password().isBlank()) {
            emp.setPassword(passwordEncoder.encode(req.password()));
        }
        apply(emp, req);
        return userRepository.save(emp);
    }

    @Transactional
    public void delete(Long id) {
        User emp = load(id);
        // Un-assign as branch manager first so the branch row is not left pointing at a deleted user.
        branchRepository.findByStoreId(emp.getStore().getId()).stream()
                .filter(b -> b.getManager() != null && b.getManager().getId().equals(emp.getId()))
                .forEach(b -> { b.setManager(null); branchRepository.save(b); });
        userRepository.delete(emp);
    }

    private User load(Long id) {
        User emp = userRepository.findById(id).orElseThrow(() -> ApiException.notFound("Employee"));
        if (!STAFF_ROLES.contains(emp.getRole())) throw ApiException.forbidden();
        currentUser.checkStore(emp.getStore());
        User me = currentUser.get();
        if (me.getRole() == UserRole.ROLE_BRANCH_MANAGER &&
                (emp.getBranch() == null || !emp.getBranch().getId().equals(me.getBranch().getId())
                 || emp.getRole() != UserRole.ROLE_CASHIER)) {
            throw ApiException.forbidden();
        }
        return emp;
    }

    private void apply(User emp, EmployeeRequest req) {
        if (!STAFF_ROLES.contains(req.role())) {
            throw ApiException.badRequest("Role must be ROLE_BRANCH_MANAGER or ROLE_CASHIER");
        }
        User me = currentUser.get();
        Long branchId = req.branchId();
        if (me.getRole() == UserRole.ROLE_BRANCH_MANAGER) {
            if (req.role() != UserRole.ROLE_CASHIER) throw ApiException.forbidden();
            branchId = me.getBranch().getId();
        }
        if (branchId == null) throw ApiException.badRequest("Please choose a branch");
        Branch branch = currentUser.checkBranch(branchId);

        emp.setFullName(req.fullName());
        emp.setPhone(req.phone());
        emp.setRole(req.role());
        emp.setBranch(branch);

        if (req.role() == UserRole.ROLE_BRANCH_MANAGER) {
            branch.setManager(emp.getId() == null ? userRepository.save(emp) : emp);
            branchRepository.save(branch);
        }
    }
}
