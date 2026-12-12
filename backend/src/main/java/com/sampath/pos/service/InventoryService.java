package com.sampath.pos.service;

import com.sampath.pos.dto.Requests.InventoryRequest;
import com.sampath.pos.entity.Branch;
import com.sampath.pos.entity.Inventory;
import com.sampath.pos.entity.Product;
import com.sampath.pos.exception.ApiException;
import com.sampath.pos.repository.InventoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final ProductService productService;
    private final CurrentUserService currentUser;

    public List<Inventory> getByBranch(Long branchId) {
        currentUser.checkBranch(branchId);
        return inventoryRepository.findByBranchIdOrderByProductNameAsc(branchId);
    }

    public List<Inventory> getLowStock(Long branchId, int threshold) {
        currentUser.checkBranch(branchId);
        return inventoryRepository.findByBranchIdAndQuantityLessThanEqual(branchId, threshold);
    }

    /** Sets the stock of a product in a branch (creates the row if it doesn't exist). */
    public Inventory upsert(InventoryRequest req) {
        Branch branch = currentUser.checkBranch(req.branchId());
        Product product = productService.load(req.productId());
        Inventory inv = inventoryRepository.findByBranchIdAndProductId(branch.getId(), product.getId())
                .orElse(Inventory.builder().branch(branch).product(product).build());
        inv.setQuantity(req.quantity());
        return inventoryRepository.save(inv);
    }

    public void delete(Long id) {
        Inventory inv = inventoryRepository.findById(id).orElseThrow(() -> ApiException.notFound("Inventory"));
        currentUser.checkBranch(inv.getBranch().getId());
        inventoryRepository.delete(inv);
    }
}
