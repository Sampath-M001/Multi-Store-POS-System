package com.sampath.pos.dto;

import com.sampath.pos.enums.PaymentType;
import com.sampath.pos.enums.StoreStatus;
import com.sampath.pos.enums.UserRole;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.List;

/** All request bodies used by the API, kept together as Java records. */
public final class Requests {

    private Requests() {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password) {}

    /** Signup creates a store owner and their store in one step. */
    public record SignupRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6) String password,
            String phone,
            @NotBlank String storeName,
            String storeType) {}

    public record StoreRequest(
            @NotBlank String name,
            String storeType,
            String description,
            String address,
            String phone,
            String email) {}

    public record StoreStatusRequest(@NotNull StoreStatus status) {}

    public record BranchRequest(
            @NotBlank String name,
            String address,
            String phone,
            String email,
            LocalTime openTime,
            LocalTime closeTime) {}

    public record CategoryRequest(@NotBlank String name) {}

    public record ProductRequest(
            @NotBlank String name,
            @NotBlank String sku,
            String description,
            String brand,
            String imageUrl,
            BigDecimal mrp,
            @NotNull @PositiveOrZero BigDecimal sellingPrice,
            Long categoryId) {}

    public record InventoryRequest(
            @NotNull Long branchId,
            @NotNull Long productId,
            @NotNull @PositiveOrZero Integer quantity) {}

    public record EmployeeRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            String phone,
            String password,          // required on create, optional on update
            @NotNull UserRole role,   // ROLE_BRANCH_MANAGER or ROLE_CASHIER
            Long branchId) {}

    public record CustomerRequest(
            @NotBlank String fullName,
            String phone,
            String email) {}

    public record OrderItemRequest(
            @NotNull Long productId,
            @NotNull @Positive Integer quantity) {}

    public record OrderRequest(
            Long customerId,
            @NotNull PaymentType paymentType,
            BigDecimal discount,
            @NotEmpty @Valid List<OrderItemRequest> items) {}

    public record RefundRequest(
            @NotNull Long orderId,
            String reason) {}
}
