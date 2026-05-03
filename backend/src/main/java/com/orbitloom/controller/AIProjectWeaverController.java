package com.orbitloom.controller;

import com.orbitloom.entity.TaskNode;
import com.orbitloom.service.AIProjectWeaverService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai-project-weaver")
public class AIProjectWeaverController {
    
    @Autowired
    private AIProjectWeaverService aiProjectWeaverService;
    
    @PostMapping("/generate-tasks")
    public List<TaskNode> generateTasks(@RequestBody GenerateTasksRequest request) {
        return aiProjectWeaverService.generateTasks(request.getProjectGoal(), request.getProjectId());
    }
    
    public static class GenerateTasksRequest {
        private String projectGoal;
        private Long projectId;
        
        // Getters and setters
        public String getProjectGoal() {
            return projectGoal;
        }
        
        public void setProjectGoal(String projectGoal) {
            this.projectGoal = projectGoal;
        }
        
        public Long getProjectId() {
            return projectId;
        }
        
        public void setProjectId(Long projectId) {
            this.projectId = projectId;
        }
    }
}