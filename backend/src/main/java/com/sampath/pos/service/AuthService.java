package com.sampath.pos.service;

import com.sampath.pos.dto.AuthResponse;
import com.sampath.pos.dto.Requests.LoginRequest;
import com.sampath.pos.dto.Requests.SignupRequest;
import com.sampath.pos.entity.Store;
import com.sampath.pos.entity.User;
import com.sampath.pos.enums.StoreStatus;
import com.sampath.pos.enums.UserRole;
import com.sampath.pos.exception.ApiException;
import com.sampath.pos.repository.StoreRepository;
import com.sampath.pos.repository.UserRepository;
import com.sampath.pos.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final StoreRepository storeRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse signup(SignupRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            throw ApiException.badRequest("Email is already registered");
        }
        User owner = userRepository.save(User.builder()
                .fullName(req.fullName())
                .email(req.email().toLowerCase())
                .phone(req.phone())
                .password(passwordEncoder.encode(req.password()))
                .role(UserRole.ROLE_STORE_ADMIN)
                .build());

        Store store = storeRepository.save(Store.builder()
                .name(req.storeName())
                .storeType(req.storeType())
                .email(owner.getEmail())
                .phone(owner.getPhone())
                .status(StoreStatus.ACTIVE)
                .owner(owner)
                .build());

        owner.setStore(store);
        owner.setLastLogin(LocalDateTime.now());
        userRepository.save(owner);

        return new AuthResponse(jwtService.generateToken(owner.getEmail(), owner.getRole().name()), owner);
    }

    @Transactional
    public AuthResponse login(LoginRequest req) {
        String email = req.email().toLowerCase();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, req.password()));
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (user.getStore() != null && user.getStore().getStatus() == StoreStatus.BLOCKED) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This store has been blocked. Contact support.");
        }
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);
        return new AuthResponse(jwtService.generateToken(user.getEmail(), user.getRole().name()), user);
    }
}
