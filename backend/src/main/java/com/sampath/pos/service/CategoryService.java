package com.sampath.pos.service;

import com.sampath.pos.dto.Requests.CategoryRequest;
import com.sampath.pos.entity.Category;
import com.sampath.pos.exception.ApiException;
import com.sampath.pos.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final CurrentUserService currentUser;

    public List<Category> getAll() {
        return categoryRepository.findByStoreIdOrderByNameAsc(currentUser.storeId());
    }

    public Category create(CategoryRequest req) {
        return categoryRepository.save(Category.builder()
                .name(req.name())
                .store(currentUser.requireStore())
                .build());
    }

    public Category update(Long id, CategoryRequest req) {
        Category c = load(id);
        c.setName(req.name());
        return categoryRepository.save(c);
    }

    public void delete(Long id) {
        categoryRepository.delete(load(id));
    }

    public Category load(Long id) {
        Category c = categoryRepository.findById(id).orElseThrow(() -> ApiException.notFound("Category"));
        currentUser.checkStore(c.getStore());
        return c;
    }
}
