package com.sampath.pos.service;

import com.sampath.pos.entity.Branch;
import com.sampath.pos.entity.Order;
import com.sampath.pos.entity.OrderItem;
import com.sampath.pos.entity.Refund;
import com.sampath.pos.enums.OrderStatus;
import com.sampath.pos.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/** Dashboard numbers for branch managers and store admins. */
@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private static final int LOW_STOCK_THRESHOLD = 10;

    private final OrderRepository orderRepository;
    private final RefundRepository refundRepository;
    private final InventoryRepository inventoryRepository;
    private final BranchRepository branchRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CurrentUserService currentUser;

    public Map<String, Object> branchSummary(Long branchId) {
        currentUser.checkBranch(branchId);
        LocalDate today = LocalDate.now();
        LocalDateTime from30 = today.minusDays(29).atStartOfDay();
        LocalDateTime end = today.plusDays(1).atStartOfDay();

        List<Order> last30 = orderRepository.findByBranchIdAndCreatedAtBetweenOrderByCreatedAtDesc(branchId, from30, end);
        List<Order> todays = last30.stream().filter(o -> !o.getCreatedAt().isBefore(today.atStartOfDay())).toList();
        List<Refund> refunds = refundRepository.findByBranchIdOrderByCreatedAtDesc(branchId).stream()
                .filter(r -> !r.getCreatedAt().isBefore(today.atStartOfDay())).toList();

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("todaySales", sum(todays));
        out.put("todayOrders", todays.size());
        out.put("todayRefunds", refunds.stream().map(Refund::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add));
        out.put("lowStockCount", inventoryRepository.findByBranchIdAndQuantityLessThanEqual(branchId, LOW_STOCK_THRESHOLD).size());
        out.put("employeeCount", userRepository.findByBranchId(branchId).size());
        out.put("dailySales", dailySales(last30, 7));
        out.put("paymentBreakdown", paymentBreakdown(last30));
        out.put("topProducts", topProducts(last30, 5));
        return out;
    }

    public Map<String, Object> storeSummary() {
        Long storeId = currentUser.storeId();
        LocalDate today = LocalDate.now();
        LocalDateTime from30 = today.minusDays(29).atStartOfDay();
        LocalDateTime end = today.plusDays(1).atStartOfDay();

        List<Order> last30 = orderRepository.findByBranchStoreIdAndCreatedAtBetween(storeId, from30, end);
        List<Order> todays = last30.stream().filter(o -> !o.getCreatedAt().isBefore(today.atStartOfDay())).toList();
        List<Refund> refunds30 = refundRepository.findByBranchStoreIdAndCreatedAtBetween(storeId, from30, end);
        List<Branch> branches = branchRepository.findByStoreId(storeId);

        List<Map<String, Object>> perBranch = new ArrayList<>();
        for (Branch b : branches) {
            List<Order> bo = last30.stream().filter(o -> o.getBranch().getId().equals(b.getId())).toList();
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("branchId", b.getId());
            row.put("branchName", b.getName());
            row.put("sales", sum(bo));
            row.put("orders", bo.size());
            perBranch.add(row);
        }

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("todaySales", sum(todays));
        out.put("todayOrders", todays.size());
        out.put("last30Sales", sum(last30));
        out.put("last30Refunds", refunds30.stream().map(Refund::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add));
        out.put("branchCount", branches.size());
        out.put("productCount", productRepository.findByStoreIdOrderByNameAsc(storeId).size());
        out.put("employeeCount", userRepository.findByStoreIdAndRoleIn(storeId,
                List.of(com.sampath.pos.enums.UserRole.ROLE_BRANCH_MANAGER, com.sampath.pos.enums.UserRole.ROLE_CASHIER)).size());
        out.put("dailySales", dailySales(last30, 7));
        out.put("branchSales", perBranch);
        out.put("paymentBreakdown", paymentBreakdown(last30));
        out.put("topProducts", topProducts(last30, 5));
        return out;
    }

    // ---------- helpers (refunded orders are not counted as sales) ----------

    private static List<Order> completed(List<Order> orders) {
        return orders.stream().filter(o -> o.getStatus() == OrderStatus.COMPLETED).toList();
    }

    private static BigDecimal sum(List<Order> orders) {
        return completed(orders).stream().map(Order::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private static List<Map<String, Object>> dailySales(List<Order> orders, int days) {
        LocalDate today = LocalDate.now();
        Map<LocalDate, BigDecimal> byDay = new TreeMap<>();
        for (int i = days - 1; i >= 0; i--) byDay.put(today.minusDays(i), BigDecimal.ZERO);
        for (Order o : completed(orders)) {
            byDay.computeIfPresent(o.getCreatedAt().toLocalDate(), (d, v) -> v.add(o.getTotalAmount()));
        }
        return byDay.entrySet().stream()
                .map(e -> Map.<String, Object>of("date", e.getKey().toString(), "sales", e.getValue()))
                .toList();
    }

    private static Map<String, BigDecimal> paymentBreakdown(List<Order> orders) {
        Map<String, BigDecimal> m = new LinkedHashMap<>();
        m.put("CASH", BigDecimal.ZERO);
        m.put("CARD", BigDecimal.ZERO);
        m.put("UPI", BigDecimal.ZERO);
        for (Order o : completed(orders)) m.merge(o.getPaymentType().name(), o.getTotalAmount(), BigDecimal::add);
        return m;
    }

    private static List<Map<String, Object>> topProducts(List<Order> orders, int limit) {
        Map<String, Integer> qty = new HashMap<>();
        Map<String, BigDecimal> revenue = new HashMap<>();
        for (Order o : completed(orders)) {
            for (OrderItem i : o.getItems()) {
                String name = i.getProduct().getName();
                qty.merge(name, i.getQuantity(), Integer::sum);
                revenue.merge(name, i.getPrice().multiply(BigDecimal.valueOf(i.getQuantity())), BigDecimal::add);
            }
        }
        return qty.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(limit)
                .map(e -> Map.<String, Object>of("name", e.getKey(), "quantity", e.getValue(), "revenue", revenue.get(e.getKey())))
                .collect(Collectors.toList());
    }
}
