package com.sampath.pos.enums;

public enum UserRole {
    ROLE_ADMIN,          // platform super admin: approves / blocks stores
    ROLE_STORE_ADMIN,    // owner of one store (tenant): manages branches, products, staff
    ROLE_BRANCH_MANAGER, // manages one branch: inventory, cashiers, reports
    ROLE_CASHIER         // runs the checkout terminal in one branch
}
