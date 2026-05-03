package com.orbitloom.controller;

import com.orbitloom.entity.User;
import com.orbitloom.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;
    
    // 模拟当前用户ID
    private static final Long CURRENT_USER_ID = 1L;
    
    // 获取用户资料
    @GetMapping("/profile")
    public ResponseEntity<User> getProfile() {
        User user = userService.getUserById(CURRENT_USER_ID);
        return ResponseEntity.ok(user);
    }
    
    // 更新用户资料
    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "nickname", required = false) String nickname) {
        try {
            User updatedUser = userService.updateProfile(CURRENT_USER_ID, file, nickname);
            return ResponseEntity.ok(updatedUser);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to upload avatar");
        }
    }
}