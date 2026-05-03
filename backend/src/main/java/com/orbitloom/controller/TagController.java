package com.orbitloom.controller;

import com.orbitloom.entity.Tag;
import com.orbitloom.repository.TagRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/tags")
@RequiredArgsConstructor
public class TagController {
    
    private final TagRepository tagRepository;
    
    // 模拟当前用户ID
    private static final Long CURRENT_USER_ID = 1L;
    
    // 获取所有标签
    @GetMapping
    public ResponseEntity<List<Tag>> getTags(@RequestParam(required = false) String search) {
        try {
            List<Tag> tags;
            if (search != null && !search.isEmpty()) {
                tags = tagRepository.findByUserIdAndNameContaining(CURRENT_USER_ID, search);
            } else {
                tags = tagRepository.findByUserId(CURRENT_USER_ID);
            }
            return ResponseEntity.ok(tags);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    // 创建新标签
    @PostMapping
    public ResponseEntity<Tag> createTag(@RequestBody Tag tag) {
        try {
            // 检查是否存在同名标签
            Optional<Tag> existingTag = tagRepository.findByNameAndUserId(tag.getName(), CURRENT_USER_ID);
            if (existingTag.isPresent()) {
                return ResponseEntity.status(HttpStatus.CONFLICT).build();
            }
            
            // 设置用户ID
            tag.setUserId(CURRENT_USER_ID);
            
            // 保存标签
            Tag savedTag = tagRepository.save(tag);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedTag);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    // 删除标签
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTag(@PathVariable Long id) {
        try {
            // 检查标签是否存在且属于当前用户
            Optional<Tag> tagOptional = tagRepository.findById(id);
            if (!tagOptional.isPresent() || !tagOptional.get().getUserId().equals(CURRENT_USER_ID)) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
            }
            
            // 删除标签
            tagRepository.deleteById(id);
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}