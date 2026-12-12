package com.sampath.pos.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** One cashier shift: opened at login time, closed at end of day with a sales summary. */
@Entity
@Table(name = "shift_reports")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ShiftReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JsonIgnoreProperties({"store", "branch"})
    private User cashier;

    @ManyToOne(optional = false)
    @JsonIgnoreProperties({"store", "manager"})
    private Branch branch;

    private LocalDateTime shiftStart;
    private LocalDateTime shiftEnd;

    @Builder.Default private BigDecimal totalSales = BigDecimal.ZERO;
    @Builder.Default private BigDecimal totalRefunds = BigDecimal.ZERO;
    @Builder.Default private BigDecimal netSales = BigDecimal.ZERO;
    @Builder.Default private Integer totalOrders = 0;
    @Builder.Default private BigDecimal cashSales = BigDecimal.ZERO;
    @Builder.Default private BigDecimal cardSales = BigDecimal.ZERO;
    @Builder.Default private BigDecimal upiSales = BigDecimal.ZERO;
}
