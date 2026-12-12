package com.sampath.pos.repository;

import com.sampath.pos.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    List<Customer> findByStoreIdOrderByFullNameAsc(Long storeId);

    @Query("""
           select c from Customer c
           where c.store.id = :storeId
             and (lower(c.fullName) like lower(concat('%', :q, '%'))
                  or c.phone like concat('%', :q, '%')
                  or lower(c.email) like lower(concat('%', :q, '%')))
           order by c.fullName
           """)
    List<Customer> search(@Param("storeId") Long storeId, @Param("q") String q);
}
