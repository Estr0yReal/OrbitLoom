package com.orbitloom.service;

import com.orbitloom.entity.TaskNode;
import com.orbitloom.repository.TaskNodeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class AIProjectWeaverService {
    
    @Autowired
    private TaskNodeRepository taskNodeRepository;
    
    public List<TaskNode> generateTasks(String projectGoal, Long projectId) {
        // 模拟生成的任务，不调用OpenAI API
        List<TaskNode> tasks = new ArrayList<>();
        
        // 生成一些示例任务
        TaskNode task1 = new TaskNode();
        task1.setProjectId(projectId);
        task1.setContent("Research project requirements");
        task1.setCompleted(false);
        task1.setParentId(null);
        tasks.add(task1);
        
        TaskNode task2 = new TaskNode();
        task2.setProjectId(projectId);
        task2.setContent("Create project plan");
        task2.setCompleted(false);
        task2.setParentId(null);
        tasks.add(task2);
        
        TaskNode task3 = new TaskNode();
        task3.setProjectId(projectId);
        task3.setContent("Implement core functionality");
        task3.setCompleted(false);
        task3.setParentId(null);
        tasks.add(task3);
        
        // 保存任务到数据库
        taskNodeRepository.saveAll(tasks);
        
        return tasks;
    }
}