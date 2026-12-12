package com.sampath.pos.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.sampath.pos.enums.UserRole;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    private String phone;

    @JsonIgnore
    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserRole role;

    /** The store (tenant) this user belongs to. Null only for the platform admin. */
    @ManyToOne
    @JsonIgnoreProperties({"owner"})
    private Store store;

    /** The branch for managers and cashiers. Null for store admins. */
    @ManyToOne
    @JsonIgnoreProperties({"manager", "store"})
    private Branch branch;

    private LocalDateTime createdAt;
    private LocalDateTime lastLogin;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
