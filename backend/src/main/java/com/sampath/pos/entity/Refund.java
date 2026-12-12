package com.sampath.pos.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.sampath.pos.enums.PaymentType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "refunds")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Refund {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    @JsonIgnoreProperties({"items", "branch", "cashier"})
    private Order order;

    private String reason;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    private PaymentType paymentType;

    @ManyToOne(optional = false)
    @JsonIgnoreProperties({"store", "manager"})
    private Branch branch;

    @ManyToOne(optional = false)
    @JsonIgnoreProperties({"store", "branch"})
    private User cashier;

    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
