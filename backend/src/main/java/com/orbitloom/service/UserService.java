package com.orbitloom.service;

import com.orbitloom.entity.User;
import com.orbitloom.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    
    // 上传目录
    private static final String UPLOAD_DIR = "uploads/avatars";
    
    // 获取用户信息
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }
    
    // 更新用户资料
    public User updateProfile(Long userId, MultipartFile file, String nickname) throws IOException {
        User user = getUserById(userId);
        
        // 更新昵称
        if (nickname != null && !nickname.isEmpty()) {
            // 简单的XSS防护，移除HTML标签
            String sanitizedNickname = nickname.replaceAll("<[^>]*>", "");
            user.setNickname(sanitizedNickname);
        }
        
        // 处理头像上传
        if (file != null && !file.isEmpty()) {
            // 验证文件大小（最大2MB）
            if (file.getSize() > 2 * 1024 * 1024) {
                throw new IllegalArgumentException("File size exceeds the limit of 2MB");
            }
            
            // 验证文件类型
            String contentType = file.getContentType();
            if (!contentType.equals("image/jpeg") && !contentType.equals("image/png")) {
                throw new IllegalArgumentException("Only JPG and PNG files are allowed");
            }
            
            // 确保上传目录存在
            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            
            // 生成唯一文件名
            String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
            Path filePath = uploadPath.resolve(fileName);
            
            // 保存文件
            Files.copy(file.getInputStream(), filePath);
            
            // 更新用户头像URL
            user.setAvatarUrl("/uploads/avatars/" + fileName);
        }
        
        return userRepository.save(user);
    }
}