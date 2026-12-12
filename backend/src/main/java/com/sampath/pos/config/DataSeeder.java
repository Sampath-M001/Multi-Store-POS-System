package com.sampath.pos.config;

import com.sampath.pos.entity.*;
import com.sampath.pos.enums.StoreStatus;
import com.sampath.pos.enums.UserRole;
import com.sampath.pos.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalTime;

/**
 * Creates demo accounts and a demo store the first time the app starts (empty database).
 * Turn off with app.seed-demo-data=false.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final StoreRepository storeRepository;
    private final BranchRepository branchRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed-demo-data:true}")
    private boolean seed;

    @Override
    @Transactional
    public void run(String... args) {
        if (!seed || userRepository.count() > 0) return;

        user("Platform Admin", "admin@pos.com", UserRole.ROLE_ADMIN, null, null);

        User owner = user("Store Owner", "owner@pos.com", UserRole.ROLE_STORE_ADMIN, null, null);
        Store store = storeRepository.save(Store.builder()
                .name("Fresh Mart").storeType("Supermarket")
                .description("Demo supermarket chain").address("MG Road, Bengaluru")
                .phone("9876500000").email("owner@pos.com")
                .status(StoreStatus.ACTIVE).owner(owner).build());
        owner.setStore(store);
        userRepository.save(owner);

        Branch main = branchRepository.save(Branch.builder().store(store).name("Indiranagar Branch")
                .address("100 Feet Road, Indiranagar").phone("9876500001")
                .openTime(LocalTime.of(9, 0)).closeTime(LocalTime.of(22, 0)).build());
        Branch second = branchRepository.save(Branch.builder().store(store).name("Jayanagar Branch")
                .address("4th Block, Jayanagar").phone("9876500002")
                .openTime(LocalTime.of(9, 0)).closeTime(LocalTime.of(21, 0)).build());

        User manager = user("Branch Manager", "manager@pos.com", UserRole.ROLE_BRANCH_MANAGER, store, main);
        main.setManager(manager);
        branchRepository.save(main);
        user("Cashier One", "cashier@pos.com", UserRole.ROLE_CASHIER, store, main);

        Category grocery = category(store, "Groceries");
        Category dairy = category(store, "Dairy");
        Category snacks = category(store, "Snacks");
        Category drinks = category(store, "Beverages");
        Category home = category(store, "Household");

        Object[][] products = {
                {"Basmati Rice 5kg", "RICE-5KG", grocery, 650, 599},
                {"Wheat Atta 10kg", "ATTA-10KG", grocery, 520, 489},
                {"Toor Dal 1kg", "DAL-1KG", grocery, 180, 165},
                {"Sunflower Oil 1L", "OIL-1L", grocery, 165, 149},
                {"Full Cream Milk 1L", "MILK-1L", dairy, 68, 66},
                {"Paneer 200g", "PANEER-200", dairy, 95, 90},
                {"Curd 500g", "CURD-500", dairy, 45, 42},
                {"Butter 100g", "BUTTER-100", dairy, 58, 56},
                {"Potato Chips", "CHIPS-50", snacks, 20, 20},
                {"Chocolate Cookies", "COOKIE-150", snacks, 40, 35},
                {"Salted Peanuts 200g", "PEANUT-200", snacks, 60, 55},
                {"Orange Juice 1L", "OJ-1L", drinks, 120, 110},
                {"Green Tea 25 bags", "TEA-25", drinks, 175, 160},
                {"Mineral Water 1L", "WATER-1L", drinks, 20, 20},
                {"Dish Wash Liquid", "DISH-500", home, 110, 99},
                {"Detergent Powder 1kg", "DET-1KG", home, 140, 129},
        };
        int i = 0;
        for (Object[] p : products) {
            Product product = productRepository.save(Product.builder()
                    .store(store).name((String) p[0]).sku((String) p[1]).category((Category) p[2])
                    .mrp(BigDecimal.valueOf((Integer) p[3])).sellingPrice(BigDecimal.valueOf((Integer) p[4]))
                    .brand("Generic").build());
            // A few items deliberately low on stock so the low-stock alert has something to show.
            int qty = (i % 5 == 0) ? 6 : 40 + (i * 7) % 60;
            inventoryRepository.save(Inventory.builder().branch(main).product(product).quantity(qty).build());
            inventoryRepository.save(Inventory.builder().branch(second).product(product).quantity(50).build());
            i++;
        }

        customerRepository.save(Customer.builder().store(store).fullName("Anil Kumar").phone("9000000001").email("anil@example.com").build());
        customerRepository.save(Customer.builder().store(store).fullName("Priya Sharma").phone("9000000002").email("priya@example.com").build());

        log.info("Demo data created. Logins (password 'password123'): admin@pos.com, owner@pos.com, manager@pos.com, cashier@pos.com");
    }

    private User user(String name, String email, UserRole role, Store store, Branch branch) {
        return userRepository.save(User.builder()
                .fullName(name).email(email).password(passwordEncoder.encode("password123"))
                .role(role).store(store).branch(branch).phone("9876543210").build());
    }

    private Category category(Store store, String name) {
        return categoryRepository.save(Category.builder().store(store).name(name).build());
    }
}
