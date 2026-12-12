package com.sampath.pos.repository;

import com.sampath.pos.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByStoreIdOrderByNameAsc(Long storeId);
}
