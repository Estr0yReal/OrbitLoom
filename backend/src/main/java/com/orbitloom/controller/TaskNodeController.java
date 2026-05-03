package com.orbitloom.controller;

import com.orbitloom.entity.TaskNode;
import com.orbitloom.repository.TaskNodeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/task-nodes")
public class TaskNodeController {
    
    @Autowired
    private TaskNodeRepository taskNodeRepository;
    
    @GetMapping
    public List<TaskNode> getAllTaskNodes() {
        return taskNodeRepository.findAll();
    }
    
    @GetMapping("/{id}")
    public TaskNode getTaskNodeById(@PathVariable Long id) {
        return taskNodeRepository.findById(id).orElse(null);
    }
    
    @PostMapping
    public TaskNode createTaskNode(@RequestBody TaskNode taskNode) {
        return taskNodeRepository.save(taskNode);
    }
    
    @PutMapping("/{id}")
    public TaskNode updateTaskNode(@PathVariable Long id, @RequestBody TaskNode taskNode) {
        TaskNode existingTaskNode = taskNodeRepository.findById(id).orElse(null);
        if (existingTaskNode != null) {
            existingTaskNode.setProjectId(taskNode.getProjectId());
            existingTaskNode.setContent(taskNode.getContent());
            existingTaskNode.setCompleted(taskNode.isCompleted());
            existingTaskNode.setParentId(taskNode.getParentId());
            return taskNodeRepository.save(existingTaskNode);
        }
        return null;
    }
    
    @DeleteMapping("/{id}")
    public void deleteTaskNode(@PathVariable Long id) {
        taskNodeRepository.deleteById(id);
    }
}