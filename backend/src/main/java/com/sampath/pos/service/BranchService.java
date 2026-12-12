package com.sampath.pos.service;

import com.sampath.pos.dto.Requests.BranchRequest;
import com.sampath.pos.entity.Branch;
import com.sampath.pos.repository.BranchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BranchService {

    private final BranchRepository branchRepository;
    private final CurrentUserService currentUser;

    public List<Branch> getMyStoreBranches() {
        return branchRepository.findByStoreId(currentUser.storeId());
    }

    public Branch getById(Long id) {
        return currentUser.checkBranch(id);
    }

    public Branch create(BranchRequest req) {
        Branch branch = Branch.builder().store(currentUser.requireStore()).build();
        apply(branch, req);
        return branchRepository.save(branch);
    }

    public Branch update(Long id, BranchRequest req) {
        Branch branch = currentUser.checkBranch(id);
        apply(branch, req);
        return branchRepository.save(branch);
    }

    public void delete(Long id) {
        branchRepository.delete(currentUser.checkBranch(id));
    }

    private void apply(Branch b, BranchRequest req) {
        b.setName(req.name());
        b.setAddress(req.address());
        b.setPhone(req.phone());
        b.setEmail(req.email());
        b.setOpenTime(req.openTime());
        b.setCloseTime(req.closeTime());
    }
}
