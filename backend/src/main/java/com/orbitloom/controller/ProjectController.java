package com.orbitloom.controller;

import com.orbitloom.entity.Project;
import com.orbitloom.repository.ProjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {
    
    @Autowired
    private ProjectRepository projectRepository;
    
    // 模拟当前用户ID
    private static final Long CURRENT_USER_ID = 1L;
    
    @GetMapping
    public List<Project> getAllProjects() {
        return projectRepository.findByUserId(CURRENT_USER_ID);
    }
    
    @GetMapping("/{id}")
    public Project getProjectById(@PathVariable Long id) {
        return projectRepository.findById(id).orElse(null);
    }
    
    @PostMapping
    public Project createProject(@RequestBody Project project) {
        project.setUserId(CURRENT_USER_ID);
        return projectRepository.save(project);
    }
    
    @PutMapping("/{id}")
    public Project updateProject(@PathVariable Long id, @RequestBody Project project) {
        Project existingProject = projectRepository.findById(id).orElse(null);
        if (existingProject != null) {
            existingProject.setName(project.getName());
            existingProject.setDescription(project.getDescription());
            existingProject.setColor(project.getColor());
            if (project.getClient() != null) {
                existingProject.setClient(project.getClient());
            }
            if (project.getBillable() != null) {
                existingProject.setBillable(project.getBillable());
            }
            return projectRepository.save(existingProject);
        }
        return null;
    }
    
    @DeleteMapping("/{id}")
    public void deleteProject(@PathVariable Long id) {
        projectRepository.deleteById(id);
    }
}