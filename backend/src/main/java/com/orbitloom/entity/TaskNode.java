package com.orbitloom.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "task_nodes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaskNode {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long projectId;
    
    private String content;
    
    private boolean isCompleted;
    
    private Long parentId; // 用于嵌套任务列表
}