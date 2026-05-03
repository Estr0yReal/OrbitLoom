package com.orbitloom.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TimeLogDTO {
    private Long id;
    private String taskName;
    private String projectName;
    private String projectColor;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private long durationSeconds;
    private List<String> tags;
    private Long goalId;
}