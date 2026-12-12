package com.sampath.pos.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "customers")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    private String phone;
    private String email;

    /** 1 point for every 100 spent. */
    @Builder.Default
    private Integer loyaltyPoints = 0;

    @JsonIgnore
    @ManyToOne(optional = false)
    private Store store;

    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
        if (loyaltyPoints == null) loyaltyPoints = 0;
    }
}
