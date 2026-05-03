package com.orbitloom.controller;

import com.orbitloom.entity.User;
import com.orbitloom.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    
    private final UserRepository userRepository;
    
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        // 查找用户
        User user = userRepository.findByEmail(request.getUsername());
        
        if (user == null) {
            user = userRepository.findByUsername(request.getUsername());
        }
        
        if (user == null) {
            // 用户不存在
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new LoginResponse("error", "Account does not exist.", null));
        }
        
        // 验证密码（实际应用中应该使用密码加密）
        if (!user.getPassword().equals(request.getPassword())) {
            // 密码错误
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new LoginResponse("error", "Invalid credentials.", null));
        }
        
        // 登录成功
        UserDetails userDetails = new UserDetails(user.getId(), user.getUsername(), user.getEmail(), user.getPlan());
        return ResponseEntity.ok(new LoginResponse("success", "Login successful.", userDetails));
    }
    
    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(@RequestBody RegisterRequest request) {
        // 检查邮箱是否已存在
        User existingUser = userRepository.findByEmail(request.getEmail());
        if (existingUser != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new LoginResponse("error", "Email already exists.", null));
        }
        
        // 检查用户名是否已存在
        existingUser = userRepository.findByUsername(request.getEmail().split("@")[0]);
        if (existingUser != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new LoginResponse("error", "Username already exists.", null));
        }
        
        // 创建新用户
        User user = new User();
        user.setUsername(request.getEmail().split("@")[0]);
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword()); // 实际应用中应该使用密码加密
        user.setNickname(request.getNickname());
        user.setPlan("Free");
        user.setActive(true);
        
        // 保存到数据库
        user = userRepository.save(user);
        
        // 注册成功
        UserDetails userDetails = new UserDetails(user.getId(), user.getUsername(), user.getEmail(), user.getPlan());
        return ResponseEntity.ok(new LoginResponse("success", "Registration successful.", userDetails));
    }

    // DTO类
    public static class LoginRequest {
        private String username; // 可以是用户名或邮箱
        private String password;
        
        // Getters and setters
        public String getUsername() {
            return username;
        }
        
        public void setUsername(String username) {
            this.username = username;
        }
        
        public String getPassword() {
            return password;
        }
        
        public void setPassword(String password) {
            this.password = password;
        }
    }
    
    public static class RegisterRequest {
        private String email;
        private String password;
        private String nickname;
        
        // Getters and setters
        public String getEmail() {
            return email;
        }
        
        public void setEmail(String email) {
            this.email = email;
        }
        
        public String getPassword() {
            return password;
        }
        
        public void setPassword(String password) {
            this.password = password;
        }
        
        public String getNickname() {
            return nickname;
        }
        
        public void setNickname(String nickname) {
            this.nickname = nickname;
        }
    }

    public static class UserDetails {
        private Long id;
        private String username;
        private String email;
        private String plan;
        
        public UserDetails(Long id, String username, String email, String plan) {
            this.id = id;
            this.username = username;
            this.email = email;
            this.plan = plan;
        }
        
        // Getters
        public Long getId() {
            return id;
        }
        
        public String getUsername() {
            return username;
        }
        
        public String getEmail() {
            return email;
        }
        
        public String getPlan() {
            return plan;
        }
    }

    public static class LoginResponse {
        private String status;
        private String message;
        private UserDetails userDetails;
        
        public LoginResponse(String status, String message, UserDetails userDetails) {
            this.status = status;
            this.message = message;
            this.userDetails = userDetails;
        }
        
        // Getters
        public String getStatus() {
            return status;
        }
        
        public String getMessage() {
            return message;
        }
        
        public UserDetails getUserDetails() {
            return userDetails;
        }
    }
}