package com.sampath.pos.service;

import com.sampath.pos.dto.Requests.OrderItemRequest;
import com.sampath.pos.dto.Requests.OrderRequest;
import com.sampath.pos.entity.*;
import com.sampath.pos.exception.ApiException;
import com.sampath.pos.repository.CustomerRepository;
import com.sampath.pos.repository.InventoryRepository;
import com.sampath.pos.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final InventoryRepository inventoryRepository;
    private final CustomerRepository customerRepository;
    private final ProductService productService;
    private final CustomerService customerService;
    private final CurrentUserService currentUser;

    /** Checkout: validates stock, deducts inventory, adds loyalty points. */
    @Transactional
    public Order create(OrderRequest req) {
        User cashier = currentUser.get();
        Branch branch = currentUser.requireBranch();

        Order order = Order.builder()
                .branch(branch)
                .cashier(cashier)
                .paymentType(req.paymentType())
                .build();

        BigDecimal subtotal = BigDecimal.ZERO;
        for (OrderItemRequest itemReq : req.items()) {
            Product product = productService.load(itemReq.productId());
            Inventory stock = inventoryRepository.findByBranchIdAndProductId(branch.getId(), product.getId())
                    .orElseThrow(() -> ApiException.badRequest(product.getName() + " is not stocked in this branch"));
            if (stock.getQuantity() < itemReq.quantity()) {
                throw ApiException.badRequest("Only " + stock.getQuantity() + " left of " + product.getName());
            }
            stock.setQuantity(stock.getQuantity() - itemReq.quantity());
            inventoryRepository.save(stock);

            order.getItems().add(OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(itemReq.quantity())
                    .price(product.getSellingPrice())
                    .build());
            subtotal = subtotal.add(product.getSellingPrice().multiply(BigDecimal.valueOf(itemReq.quantity())));
        }

        BigDecimal discount = req.discount() == null ? BigDecimal.ZERO : req.discount().max(BigDecimal.ZERO).min(subtotal);
        order.setDiscount(discount);
        order.setTotalAmount(subtotal.subtract(discount));

        if (req.customerId() != null) {
            Customer customer = customerService.load(req.customerId());
            customer.setLoyaltyPoints(customer.getLoyaltyPoints() + loyaltyPointsFor(order.getTotalAmount()));
            customerRepository.save(customer);
            order.setCustomer(customer);
        }
        return orderRepository.save(order);
    }

    public Order getById(Long id) {
        Order order = orderRepository.findById(id).orElseThrow(() -> ApiException.notFound("Order"));
        currentUser.checkBranch(order.getBranch().getId());
        return order;
    }

    public List<Order> getByBranch(Long branchId, LocalDate from, LocalDate to) {
        currentUser.checkBranch(branchId);
        if (from == null && to == null) return orderRepository.findByBranchIdOrderByCreatedAtDesc(branchId);
        LocalDateTime start = (from == null ? LocalDate.of(2000, 1, 1) : from).atStartOfDay();
        LocalDateTime end = (to == null ? LocalDate.now() : to).plusDays(1).atStartOfDay();
        return orderRepository.findByBranchIdAndCreatedAtBetweenOrderByCreatedAtDesc(branchId, start, end);
    }

    public List<Order> getMyOrders() {
        return orderRepository.findByCashierIdOrderByCreatedAtDesc(currentUser.get().getId());
    }

    public static int loyaltyPointsFor(BigDecimal amount) {
        return amount.divide(BigDecimal.valueOf(100), 0, java.math.RoundingMode.DOWN).intValue();
    }
}
