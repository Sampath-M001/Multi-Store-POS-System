package com.sampath.pos.service;

import com.sampath.pos.dto.Requests.CustomerRequest;
import com.sampath.pos.entity.Customer;
import com.sampath.pos.entity.Order;
import com.sampath.pos.exception.ApiException;
import com.sampath.pos.repository.CustomerRepository;
import com.sampath.pos.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final OrderRepository orderRepository;
    private final CurrentUserService currentUser;

    public List<Customer> getAll(String q) {
        Long storeId = currentUser.storeId();
        if (q == null || q.isBlank()) return customerRepository.findByStoreIdOrderByFullNameAsc(storeId);
        return customerRepository.search(storeId, q.trim());
    }

    public Customer create(CustomerRequest req) {
        Customer c = Customer.builder().store(currentUser.requireStore()).build();
        apply(c, req);
        return customerRepository.save(c);
    }

    public Customer update(Long id, CustomerRequest req) {
        Customer c = load(id);
        apply(c, req);
        return customerRepository.save(c);
    }

    public void delete(Long id) {
        customerRepository.delete(load(id));
    }

    public List<Order> getOrders(Long id) {
        load(id);
        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(id);
    }

    public Customer load(Long id) {
        Customer c = customerRepository.findById(id).orElseThrow(() -> ApiException.notFound("Customer"));
        currentUser.checkStore(c.getStore());
        return c;
    }

    private void apply(Customer c, CustomerRequest req) {
        c.setFullName(req.fullName());
        c.setPhone(req.phone());
        c.setEmail(req.email());
    }
}
