package com.orbitloom.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "goals")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Goal {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long userId;
    
    private String title;
    
    private double targetValue;
    
    private double currentValue;
    
    private LocalDate deadline;
    
    private String frequency;
    
    @Enumerated(EnumType.STRING)
    private GoalStatus status;
    
    public enum GoalStatus {
        ACTIVE,
        COMPLETED
    }
}