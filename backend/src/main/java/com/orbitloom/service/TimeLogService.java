package com.orbitloom.service;

import com.orbitloom.dto.GroupedTimeLogDTO;
import com.orbitloom.dto.TimeLogDTO;
import com.orbitloom.entity.Project;
import com.orbitloom.entity.TimeLog;
import com.orbitloom.entity.Tag;
import com.orbitloom.repository.ProjectRepository;
import com.orbitloom.repository.TimeLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TimeLogService {
    
    private final TimeLogRepository timeLogRepository;
    private final ProjectRepository projectRepository;
    
    private static final Long CURRENT_USER_ID = 1L;
    
    public List<TimeLogDTO> getTimeLogs(LocalDateTime startDate, LocalDateTime endDate, int page, int pageSize) {
        List<TimeLog> timeLogs = timeLogRepository.findByUserId(CURRENT_USER_ID);
        
        timeLogs.sort((a, b) -> b.getStartTime().compareTo(a.getStartTime()));
        
        if (startDate != null) {
            timeLogs = timeLogs.stream()
                .filter(log -> log.getStartTime().isAfter(startDate) || log.getStartTime().isEqual(startDate))
                .collect(Collectors.toList());
        }
        
        if (endDate != null) {
            timeLogs = timeLogs.stream()
                .filter(log -> log.getEndTime().isBefore(endDate) || log.getEndTime().isEqual(endDate))
                .collect(Collectors.toList());
        }
        
        int startIndex = page * pageSize;
        int endIndex = Math.min(startIndex + pageSize, timeLogs.size());
        if (startIndex < timeLogs.size()) {
            timeLogs = timeLogs.subList(startIndex, endIndex);
        } else {
            timeLogs = List.of();
        }
        
        Map<Long, Project> projectMap = projectRepository.findByUserId(CURRENT_USER_ID).stream()
            .collect(Collectors.toMap(Project::getId, p -> p));
        
        return timeLogs.stream()
            .map(log -> convertToDTO(log, projectMap))
            .collect(Collectors.toList());
    }
    
    public long calculateTotalDurationForDay(LocalDate date) {
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.atTime(LocalTime.MAX);
        
        List<TimeLog> timeLogs = timeLogRepository.findByUserId(CURRENT_USER_ID);
        
        List<TimeLog> dayLogs = timeLogs.stream()
            .filter(log -> {
                LocalDateTime startTime = log.getStartTime();
                LocalDateTime endTime = log.getEndTime();
                return (startTime.isAfter(startOfDay) || startTime.isEqual(startOfDay)) &&
                       (endTime.isBefore(endOfDay) || endTime.isEqual(endOfDay));
            })
            .collect(Collectors.toList());
        
        return dayLogs.stream()
            .mapToLong(log -> (long) (log.getDuration() * 60))
            .sum();
    }
    
    private TimeLogDTO convertToDTO(TimeLog timeLog, Map<Long, Project> projectMap) {
        String projectName = "No Project";
        String projectColor = "#9CA3AF";
        
        if (timeLog.getProjectId() != null) {
            Project project = projectMap.get(timeLog.getProjectId());
            if (project != null) {
                projectName = project.getName();
                projectColor = project.getColor() != null ? project.getColor() : "#9CA3AF";
            } else {
                projectName = "Project #" + timeLog.getProjectId();
            }
        }
        
        String taskName = timeLog.getTaskName() != null ? timeLog.getTaskName() : "Unknown Task";
        
        List<String> tags = timeLog.getTags() != null ? timeLog.getTags().stream()
            .map(Tag::getName)
            .collect(Collectors.toList()) : List.of();
        
        long durationSeconds = (long) (timeLog.getDuration() * 60);
        
        return new TimeLogDTO(
            timeLog.getId(),
            taskName,
            projectName,
            projectColor,
            timeLog.getStartTime(),
            timeLog.getEndTime(),
            durationSeconds,
            tags,
            timeLog.getGoalId()
        );
    }
    
    public List<GroupedTimeLogDTO> getGroupedTimeLogs() {
        List<TimeLog> timeLogs = timeLogRepository.findByUserId(CURRENT_USER_ID);
        
        Map<Long, Project> projectMap = projectRepository.findByUserId(CURRENT_USER_ID).stream()
            .collect(Collectors.toMap(Project::getId, p -> p));
        
        Map<LocalDate, List<TimeLog>> groupedByDate = timeLogs.stream()
            .collect(Collectors.groupingBy(log -> log.getStartTime().toLocalDate()));
        
        List<GroupedTimeLogDTO> groupedDTOs = groupedByDate.entrySet().stream()
            .map(entry -> {
                LocalDate date = entry.getKey();
                List<TimeLog> logs = entry.getValue();
                
                long totalSeconds = logs.stream()
                    .mapToLong(log -> (long) (log.getDuration() * 60))
                    .sum();
                
                String dailyTotal = formatDuration(totalSeconds);
                
                List<TimeLogDTO> entries = logs.stream()
                    .map(log -> convertToDTO(log, projectMap))
                    .sorted((a, b) -> b.getStartTime().compareTo(a.getStartTime()))
                    .collect(Collectors.toList());
                
                return new GroupedTimeLogDTO(date, dailyTotal, entries);
            })
            .collect(Collectors.toList());
        
        groupedDTOs.sort((a, b) -> b.getDate().compareTo(a.getDate()));
        
        return groupedDTOs;
    }
    
    private String formatDuration(long totalSeconds) {
        long hours = totalSeconds / 3600;
        long minutes = (totalSeconds % 3600) / 60;
        long seconds = totalSeconds % 60;
        return String.format("%02d:%02d:%02d", hours, minutes, seconds);
    }
}
