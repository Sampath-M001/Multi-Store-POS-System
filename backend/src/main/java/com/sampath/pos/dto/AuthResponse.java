package com.sampath.pos.dto;

import com.sampath.pos.entity.User;

public record AuthResponse(String token, User user) {}
