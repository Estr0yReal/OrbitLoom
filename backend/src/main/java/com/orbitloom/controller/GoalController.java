package com.orbitloom.controller;

import com.orbitloom.entity.Goal;
import com.orbitloom.service.GoalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/goals")
@RequiredArgsConstructor
public class GoalController {
    private final GoalService goalService;
    
    // 模拟当前用户ID
    private static final Long CURRENT_USER_ID = 1L;
    
    // 获取所有活动目标
    @GetMapping
    public ResponseEntity<List<Goal>> getActiveGoals() {
        List<Goal> goals = goalService.getActiveGoals(CURRENT_USER_ID);
        return ResponseEntity.ok(goals);
    }
    
    // 创建新目标
    @PostMapping
    public ResponseEntity<Goal> createGoal(@RequestBody Goal goal) {
        goal.setUserId(CURRENT_USER_ID);
        Goal createdGoal = goalService.createGoal(goal);
        return ResponseEntity.ok(createdGoal);
    }
    
    // 更新目标
    @PutMapping("/{id}")
    public ResponseEntity<Goal> updateGoal(@PathVariable Long id, @RequestBody Goal goal) {
        Goal updatedGoal = goalService.updateGoal(id, goal);
        return ResponseEntity.ok(updatedGoal);
    }
    
    // 计算目标进度
    @PostMapping("/{id}/calculate-progress")
    public ResponseEntity<Goal> calculateGoalProgress(@PathVariable Long id) {
        goalService.calculateGoalProgress(id, CURRENT_USER_ID);
        List<Goal> goals = goalService.getActiveGoals(CURRENT_USER_ID);
        Goal updatedGoal = goals.stream()
                .filter(g -> g.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Goal not found"));
        return ResponseEntity.ok(updatedGoal);
    }
    
    // 删除目标
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoal(@PathVariable Long id) {
        goalService.deleteGoal(id);
        return ResponseEntity.ok().build();
    }
    
    // 获取所有目标（包括已完成）
    @GetMapping("/all")
    public ResponseEntity<List<Goal>> getAllGoals() {
        List<Goal> goals = goalService.getAllGoals(CURRENT_USER_ID);
        return ResponseEntity.ok(goals);
    }
    
    // 获取已完成目标
    @GetMapping("/completed")
    public ResponseEntity<List<Goal>> getCompletedGoals() {
        List<Goal> goals = goalService.getCompletedGoals(CURRENT_USER_ID);
        return ResponseEntity.ok(goals);
    }
}