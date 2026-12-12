package com.sampath.pos.service;

import com.sampath.pos.dto.Requests.ProductRequest;
import com.sampath.pos.entity.Product;
import com.sampath.pos.exception.ApiException;
import com.sampath.pos.repository.InventoryRepository;
import com.sampath.pos.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final CategoryService categoryService;
    private final CurrentUserService currentUser;

    public List<Product> getAll(String q) {
        Long storeId = currentUser.storeId();
        if (q == null || q.isBlank()) return productRepository.findByStoreIdOrderByNameAsc(storeId);
        return productRepository.search(storeId, q.trim());
    }

    public Product getById(Long id) {
        return load(id);
    }

    public Product create(ProductRequest req) {
        Long storeId = currentUser.storeId();
        if (productRepository.existsByStoreIdAndSku(storeId, req.sku())) {
            throw ApiException.badRequest("A product with SKU " + req.sku() + " already exists");
        }
        Product p = Product.builder().store(currentUser.requireStore()).build();
        apply(p, req);
        return productRepository.save(p);
    }

    public Product update(Long id, ProductRequest req) {
        Product p = load(id);
        if (!p.getSku().equals(req.sku()) && productRepository.existsByStoreIdAndSku(p.getStore().getId(), req.sku())) {
            throw ApiException.badRequest("A product with SKU " + req.sku() + " already exists");
        }
        apply(p, req);
        return productRepository.save(p);
    }

    @Transactional
    public void delete(Long id) {
        Product p = load(id);
        inventoryRepository.deleteByProductId(p.getId());
        productRepository.delete(p);
    }

    public Product load(Long id) {
        Product p = productRepository.findById(id).orElseThrow(() -> ApiException.notFound("Product"));
        currentUser.checkStore(p.getStore());
        return p;
    }

    private void apply(Product p, ProductRequest req) {
        p.setName(req.name());
        p.setSku(req.sku());
        p.setDescription(req.description());
        p.setBrand(req.brand());
        p.setImageUrl(req.imageUrl());
        p.setMrp(req.mrp());
        p.setSellingPrice(req.sellingPrice());
        p.setCategory(req.categoryId() == null ? null : categoryService.load(req.categoryId()));
    }
}
