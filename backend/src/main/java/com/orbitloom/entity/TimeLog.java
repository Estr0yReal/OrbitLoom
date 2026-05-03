package com.orbitloom.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "time_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TimeLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long userId;
    
    private Long projectId;
    
    private Long taskNodeId;
    
    private String taskName;
    
    private LocalDateTime startTime;
    
    private LocalDateTime endTime;
    
    private double duration;
    
    private Long goalId;
    
    @ManyToMany
    @JoinTable(
        name = "time_log_tags",
        joinColumns = @JoinColumn(name = "time_log_id"),
        inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    private Set<Tag> tags;

    @Transient
    private List<Long> tagIds;
}