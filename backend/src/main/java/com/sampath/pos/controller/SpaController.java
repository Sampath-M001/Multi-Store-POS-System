package com.sampath.pos.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Live demo: the React app is bundled inside the Spring Boot jar (static/).
 * Page refreshes on React routes such as /store/products are sent to index.html
 * so React Router can show the right page.
 */
@Controller
public class SpaController {

    @GetMapping({"/", "/login", "/signup", "/admin", "/admin/**",
            "/store", "/store/**", "/branch", "/branch/**", "/cashier", "/cashier/**"})
    public String app() {
        return "forward:/index.html";
    }
}
