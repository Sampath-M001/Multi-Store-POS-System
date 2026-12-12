package com.sampath.pos.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.sampath.pos.enums.StoreStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/** A store is one tenant of the SaaS platform (for example a supermarket chain). */
@Entity
@Table(name = "stores")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Store {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String storeType;   // e.g. Supermarket, Pharmacy, Electronics
    private String description;
    private String address;
    private String phone;
    private String email;

    @Enumerated(EnumType.STRING)
    private StoreStatus status;

    @OneToOne
    @JsonIgnoreProperties({"store", "branch"})
    private User owner;

    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
        if (status == null) status = StoreStatus.ACTIVE;
    }
}
