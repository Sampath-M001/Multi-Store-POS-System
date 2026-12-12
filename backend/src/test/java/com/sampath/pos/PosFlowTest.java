package com.sampath.pos;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** End-to-end check of the main flow using the demo data and an in-memory database. */
@SpringBootTest
@AutoConfigureMockMvc
class PosFlowTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private String login(String email) throws Exception {
        String body = mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"password123\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return "Bearer " + json.readTree(body).get("token").asText();
    }

    private JsonNode getJson(String url, String token) throws Exception {
        return json.readTree(mvc.perform(get(url).header("Authorization", token))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
    }

    @Test
    void fullCheckoutRefundAndShiftFlow() throws Exception {
        mvc.perform(get("/api/products")).andExpect(status().isUnauthorized());

        String cashier = login("cashier@pos.com");
        JsonNode me = getJson("/api/users/profile", cashier);
        long branchId = me.get("branch").get("id").asLong();

        mvc.perform(post("/api/shifts/start").header("Authorization", cashier)).andExpect(status().isOk());

        JsonNode products = getJson("/api/products", cashier);
        assertThat(products.size()).isEqualTo(16);
        long productId = products.get(0).get("id").asLong();
        long customerId = getJson("/api/customers", cashier).get(0).get("id").asLong();

        String orderBody = "{\"customerId\":" + customerId + ",\"paymentType\":\"UPI\",\"items\":[{\"productId\":" + productId + ",\"quantity\":2}]}";
        JsonNode order = json.readTree(mvc.perform(post("/api/orders").header("Authorization", cashier)
                        .contentType(MediaType.APPLICATION_JSON).content(orderBody))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertThat(order.get("items").size()).isEqualTo(1);

        // Too much quantity is rejected
        mvc.perform(post("/api/orders").header("Authorization", cashier).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"paymentType\":\"CASH\",\"items\":[{\"productId\":" + productId + ",\"quantity\":99999}]}"))
                .andExpect(status().isBadRequest());

        // Cashier cannot create products
        mvc.perform(post("/api/products").header("Authorization", cashier).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"X\",\"sku\":\"X1\",\"sellingPrice\":10}"))
                .andExpect(status().isForbidden());

        mvc.perform(post("/api/refunds").header("Authorization", cashier).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"orderId\":" + order.get("id").asLong() + ",\"reason\":\"Damaged\"}"))
                .andExpect(status().isOk());

        JsonNode shift = json.readTree(mvc.perform(post("/api/shifts/end").header("Authorization", cashier))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertThat(shift.get("totalOrders").asInt()).isEqualTo(1);
        assertThat(shift.get("netSales").decimalValue().signum()).isZero();

        String manager = login("manager@pos.com");
        JsonNode analytics = getJson("/api/analytics/branch/" + branchId, manager);
        assertThat(analytics.get("dailySales").size()).isEqualTo(7);
        assertThat(getJson("/api/refunds/branch/" + branchId, manager).size()).isEqualTo(1);
        assertThat(getJson("/api/inventory/branch/" + branchId + "/low-stock", manager).size()).isGreaterThan(0);

        String owner = login("owner@pos.com");
        JsonNode store = getJson("/api/analytics/store", owner);
        assertThat(store.get("branchCount").asInt()).isEqualTo(2);
        assertThat(getJson("/api/employees", owner).size()).isEqualTo(2);
        assertThat(getJson("/api/branches", owner).size()).isEqualTo(2);

        // New tenant cannot see the demo store's products
        String signup = mvc.perform(post("/auth/signup").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"New Owner\",\"email\":\"new@shop.com\",\"password\":\"secret12\",\"storeName\":\"New Shop\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String newOwner = "Bearer " + json.readTree(signup).get("token").asText();
        assertThat(getJson("/api/products", newOwner).size()).isZero();
        mvc.perform(get("/api/products/" + productId).header("Authorization", newOwner)).andExpect(status().isForbidden());

        String admin = login("admin@pos.com");
        assertThat(getJson("/api/admin/stores", admin).size()).isEqualTo(2);
        mvc.perform(get("/api/admin/stores").header("Authorization", owner)).andExpect(status().isForbidden());
    }
}
