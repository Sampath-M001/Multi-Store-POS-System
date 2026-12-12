package com.sampath.pos.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "products",
       uniqueConstraints = @UniqueConstraint(columnNames = {"store_id", "sku"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String sku;

    private String description;
    private String brand;
    private String imageUrl;

    /** Maximum retail price (printed price). */
    @Column(precision = 12, scale = 2)
    private BigDecimal mrp;

    /** Price the customer actually pays. */
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal sellingPrice;

    @ManyToOne
    private Category category;

    @JsonIgnore
    @ManyToOne(optional = false)
    private Store store;

    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
