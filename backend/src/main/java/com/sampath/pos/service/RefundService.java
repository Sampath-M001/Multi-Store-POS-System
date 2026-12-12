package com.sampath.pos.service;

import com.sampath.pos.dto.Requests.RefundRequest;
import com.sampath.pos.entity.*;
import com.sampath.pos.enums.OrderStatus;
import com.sampath.pos.exception.ApiException;
import com.sampath.pos.repository.CustomerRepository;
import com.sampath.pos.repository.InventoryRepository;
import com.sampath.pos.repository.OrderRepository;
import com.sampath.pos.repository.RefundRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RefundService {

    private final RefundRepository refundRepository;
    private final OrderRepository orderRepository;
    private final InventoryRepository inventoryRepository;
    private final CustomerRepository customerRepository;
    private final OrderService orderService;
    private final CurrentUserService currentUser;

    /** Full refund of an order: puts items back in stock and removes the loyalty points earned. */
    @Transactional
    public Refund create(RefundRequest req) {
        Order order = orderService.getById(req.orderId());
        if (order.getStatus() == OrderStatus.REFUNDED || refundRepository.existsByOrderId(order.getId())) {
            throw ApiException.badRequest("This order has already been refunded");
        }

        for (OrderItem item : order.getItems()) {
            inventoryRepository.findByBranchIdAndProductId(order.getBranch().getId(), item.getProduct().getId())
                    .ifPresent(inv -> {
                        inv.setQuantity(inv.getQuantity() + item.getQuantity());
                        inventoryRepository.save(inv);
                    });
        }

        Customer customer = order.getCustomer();
        if (customer != null) {
            int points = OrderService.loyaltyPointsFor(order.getTotalAmount());
            customer.setLoyaltyPoints(Math.max(0, customer.getLoyaltyPoints() - points));
            customerRepository.save(customer);
        }

        order.setStatus(OrderStatus.REFUNDED);
        orderRepository.save(order);

        return refundRepository.save(Refund.builder()
                .order(order)
                .reason(req.reason())
                .amount(order.getTotalAmount())
                .paymentType(order.getPaymentType())
                .branch(order.getBranch())
                .cashier(currentUser.get())
                .build());
    }

    public List<Refund> getByBranch(Long branchId) {
        currentUser.checkBranch(branchId);
        return refundRepository.findByBranchIdOrderByCreatedAtDesc(branchId);
    }
}
