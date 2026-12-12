package com.sampath.pos.service;

import com.sampath.pos.entity.Order;
import com.sampath.pos.entity.Refund;
import com.sampath.pos.entity.ShiftReport;
import com.sampath.pos.entity.User;
import com.sampath.pos.enums.PaymentType;
import com.sampath.pos.exception.ApiException;
import com.sampath.pos.repository.OrderRepository;
import com.sampath.pos.repository.RefundRepository;
import com.sampath.pos.repository.ShiftReportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ShiftReportService {

    private final ShiftReportRepository shiftRepository;
    private final OrderRepository orderRepository;
    private final RefundRepository refundRepository;
    private final CurrentUserService currentUser;

    public ShiftReport start() {
        User cashier = currentUser.get();
        return shiftRepository.findFirstByCashierIdAndShiftEndIsNullOrderByShiftStartDesc(cashier.getId())
                .orElseGet(() -> shiftRepository.save(ShiftReport.builder()
                        .cashier(cashier)
                        .branch(currentUser.requireBranch())
                        .shiftStart(LocalDateTime.now())
                        .build()));
    }

    /** The open shift with live totals (not saved), or empty if no shift is open. */
    public Optional<ShiftReport> current() {
        return shiftRepository.findFirstByCashierIdAndShiftEndIsNullOrderByShiftStartDesc(currentUser.get().getId())
                .map(shift -> {
                    fillTotals(shift, LocalDateTime.now());
                    return shift;
                });
    }

    public ShiftReport end() {
        ShiftReport shift = openShift();
        LocalDateTime now = LocalDateTime.now();
        fillTotals(shift, now);
        shift.setShiftEnd(now);
        return shiftRepository.save(shift);
    }

    public List<ShiftReport> getByBranch(Long branchId) {
        currentUser.checkBranch(branchId);
        return shiftRepository.findByBranchIdOrderByShiftStartDesc(branchId);
    }

    public List<ShiftReport> getMine() {
        return shiftRepository.findByCashierIdOrderByShiftStartDesc(currentUser.get().getId());
    }

    private ShiftReport openShift() {
        return shiftRepository.findFirstByCashierIdAndShiftEndIsNullOrderByShiftStartDesc(currentUser.get().getId())
                .orElseThrow(() -> ApiException.badRequest("No open shift. Start a shift first."));
    }

    private void fillTotals(ShiftReport shift, LocalDateTime until) {
        Long cashierId = shift.getCashier().getId();
        List<Order> orders = orderRepository.findByCashierIdAndCreatedAtBetween(cashierId, shift.getShiftStart(), until);
        List<Refund> refunds = refundRepository.findByCashierIdAndCreatedAtBetween(cashierId, shift.getShiftStart(), until);

        BigDecimal total = BigDecimal.ZERO, cash = BigDecimal.ZERO, card = BigDecimal.ZERO, upi = BigDecimal.ZERO;
        for (Order o : orders) {
            total = total.add(o.getTotalAmount());
            if (o.getPaymentType() == PaymentType.CASH) cash = cash.add(o.getTotalAmount());
            if (o.getPaymentType() == PaymentType.CARD) card = card.add(o.getTotalAmount());
            if (o.getPaymentType() == PaymentType.UPI) upi = upi.add(o.getTotalAmount());
        }
        BigDecimal refunded = refunds.stream().map(Refund::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);

        shift.setTotalOrders(orders.size());
        shift.setTotalSales(total);
        shift.setTotalRefunds(refunded);
        shift.setNetSales(total.subtract(refunded));
        shift.setCashSales(cash);
        shift.setCardSales(card);
        shift.setUpiSales(upi);
    }

}
