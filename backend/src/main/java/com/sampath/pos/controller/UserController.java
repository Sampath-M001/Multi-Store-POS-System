package com.sampath.pos.controller;

import com.sampath.pos.entity.User;
import com.sampath.pos.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final CurrentUserService currentUser;

    @GetMapping("/profile")
    public User profile() {
        return currentUser.get();
    }
}
