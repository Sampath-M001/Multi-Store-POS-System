package com.sampath.pos.repository;

import com.sampath.pos.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByStoreIdOrderByNameAsc(Long storeId);

    @Query("""
           select p from Product p
           where p.store.id = :storeId
             and (lower(p.name) like lower(concat('%', :q, '%'))
                  or lower(p.sku) like lower(concat('%', :q, '%'))
                  or lower(p.brand) like lower(concat('%', :q, '%')))
           order by p.name
           """)
    List<Product> search(@Param("storeId") Long storeId, @Param("q") String q);

    boolean existsByStoreIdAndSku(Long storeId, String sku);
}
