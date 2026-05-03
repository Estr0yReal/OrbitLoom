package com.orbitloom.controller;

import com.orbitloom.dto.GroupedTimeLogDTO;
import com.orbitloom.dto.TimeLogDTO;
import com.orbitloom.entity.Tag;
import com.orbitloom.entity.TimeLog;
import com.orbitloom.repository.TagRepository;
import com.orbitloom.repository.TimeLogRepository;
import com.orbitloom.service.GoalService;
import com.orbitloom.service.TimeLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/time-logs")
public class TimeLogController {
    
    @Autowired
    private TimeLogRepository timeLogRepository;
    
    @Autowired
    private TimeLogService timeLogService;
    
    @Autowired
    private GoalService goalService;

    @Autowired
    private TagRepository tagRepository;
    
    @GetMapping
    public List<TimeLogDTO> getAllTimeLogs(
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return timeLogService.getTimeLogs(startDate, endDate, page, pageSize);
    }
    
    @GetMapping("/{id}")
    public TimeLog getTimeLogById(@PathVariable Long id) {
        return timeLogRepository.findById(id).orElse(null);
    }
    
    private static final Long CURRENT_USER_ID = 1L;
    
    @PostMapping
    public TimeLog createTimeLog(@RequestBody TimeLog timeLog) {
        timeLog.setUserId(CURRENT_USER_ID);
        List<Long> tagIds = timeLog.getTagIds();
        timeLog.setTags(null);
        TimeLog saved = timeLogRepository.save(timeLog);
        if (tagIds != null && !tagIds.isEmpty()) {
            Set<Tag> managedTags = tagIds.stream()
                .map(tagRepository::findById)
                .filter(Optional::isPresent)
                .map(Optional::get)
                .collect(Collectors.toSet());
            saved.setTags(managedTags);
            saved = timeLogRepository.save(saved);
        }
        if (saved.getGoalId() != null) {
            goalService.calculateGoalProgress(saved.getGoalId(), CURRENT_USER_ID);
        }
        return saved;
    }
    
    @PutMapping("/{id}")
    public TimeLog updateTimeLog(@PathVariable Long id, @RequestBody TimeLog timeLog) {
        TimeLog existingTimeLog = timeLogRepository.findById(id).orElse(null);
        if (existingTimeLog != null) {
            Long oldGoalId = existingTimeLog.getGoalId();
            existingTimeLog.setProjectId(timeLog.getProjectId());
            existingTimeLog.setTaskName(timeLog.getTaskName());
            existingTimeLog.setTaskNodeId(timeLog.getTaskNodeId());
            existingTimeLog.setStartTime(timeLog.getStartTime());
            existingTimeLog.setEndTime(timeLog.getEndTime());
            existingTimeLog.setDuration(timeLog.getDuration());
            existingTimeLog.setGoalId(timeLog.getGoalId());
            if (timeLog.getTagIds() != null) {
                Set<Tag> managedTags = timeLog.getTagIds().stream()
                    .map(tagRepository::findById)
                    .filter(Optional::isPresent)
                    .map(Optional::get)
                    .collect(Collectors.toSet());
                existingTimeLog.setTags(managedTags);
            }
            TimeLog saved = timeLogRepository.save(existingTimeLog);
            if (saved.getGoalId() != null) {
                goalService.calculateGoalProgress(saved.getGoalId(), CURRENT_USER_ID);
            }
            if (oldGoalId != null && !oldGoalId.equals(saved.getGoalId())) {
                goalService.calculateGoalProgress(oldGoalId, CURRENT_USER_ID);
            }
            return saved;
        }
        return null;
    }
    
    @DeleteMapping("/{id}")
    public void deleteTimeLog(@PathVariable Long id) {
        TimeLog existing = timeLogRepository.findById(id).orElse(null);
        if (existing != null) {
            Long goalId = existing.getGoalId();
            timeLogRepository.deleteById(id);
            if (goalId != null) {
                goalService.calculateGoalProgress(goalId, CURRENT_USER_ID);
            }
        }
    }
    
    @GetMapping("/grouped")
    public List<GroupedTimeLogDTO> getGroupedTimeLogs() {
        return timeLogService.getGroupedTimeLogs();
    }
    
    @GetMapping("/week")
    public List<TimeLog> getTimeLogsByWeek(
            @RequestParam String startDate,
            @RequestParam String endDate) {
        LocalDateTime start = LocalDateTime.parse(startDate);
        LocalDateTime end = LocalDateTime.parse(endDate);
        return timeLogRepository.findByUserIdAndStartTimeBetween(CURRENT_USER_ID, start, end);
    }
}