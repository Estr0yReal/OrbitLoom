package com.orbitloom.service;

import com.orbitloom.entity.Goal;
import com.orbitloom.entity.TimeLog;
import com.orbitloom.repository.GoalRepository;
import com.orbitloom.repository.TimeLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GoalService {
    private final GoalRepository goalRepository;
    private final TimeLogRepository timeLogRepository;
    
    public List<Goal> getActiveGoals(Long userId) {
        return goalRepository.findByUserIdAndStatus(userId, Goal.GoalStatus.ACTIVE);
    }
    
    public Goal createGoal(Goal goal) {
        goal.setStatus(Goal.GoalStatus.ACTIVE);
        if (goal.getFrequency() == null) {
            goal.setFrequency("every day");
        }
        return goalRepository.save(goal);
    }
    
    public Goal updateGoal(Long id, Goal updatedGoal) {
        Goal existingGoal = goalRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Goal not found"));
        
        if (updatedGoal.getTitle() != null) {
            existingGoal.setTitle(updatedGoal.getTitle());
        }
        if (updatedGoal.getTargetValue() > 0) {
            existingGoal.setTargetValue(updatedGoal.getTargetValue());
        }
        if (updatedGoal.getCurrentValue() >= 0) {
            existingGoal.setCurrentValue(updatedGoal.getCurrentValue());
        }
        if (updatedGoal.getDeadline() != null) {
            existingGoal.setDeadline(updatedGoal.getDeadline());
        }
        if (updatedGoal.getFrequency() != null) {
            existingGoal.setFrequency(updatedGoal.getFrequency());
        }
        if (updatedGoal.getStatus() != null) {
            existingGoal.setStatus(updatedGoal.getStatus());
        }
        
        if (existingGoal.getCurrentValue() >= existingGoal.getTargetValue()) {
            existingGoal.setStatus(Goal.GoalStatus.COMPLETED);
        }
        
        return goalRepository.save(existingGoal);
    }
    
    public void calculateGoalProgress(Long goalId, Long userId) {
        Goal goal = goalRepository.findById(goalId)
                .orElseThrow(() -> new IllegalArgumentException("Goal not found"));
        
        String frequency = goal.getFrequency() != null ? goal.getFrequency() : "every day";
        LocalDateTime rangeStart;
        LocalDateTime rangeEnd;
        LocalDate today = LocalDate.now();
        
        switch (frequency) {
            case "every week":
                LocalDate weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
                LocalDate weekEnd = today.with(TemporalAdjusters.nextOrSame(DayOfWeek.SUNDAY));
                rangeStart = weekStart.atStartOfDay();
                rangeEnd = weekEnd.atTime(LocalTime.MAX);
                break;
            case "weekdays":
                LocalDate weekdayWeekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
                LocalDate weekdayWeekEnd = today.with(TemporalAdjusters.nextOrSame(DayOfWeek.FRIDAY));
                rangeStart = weekdayWeekStart.atStartOfDay();
                rangeEnd = weekdayWeekEnd.atTime(LocalTime.MAX);
                break;
            default:
                rangeStart = today.atStartOfDay();
                rangeEnd = today.atTime(LocalTime.MAX);
                break;
        }
        
        List<TimeLog> timeLogs = timeLogRepository.findByGoalIdAndStartTimeBetween(goalId, rangeStart, rangeEnd);
        double totalHours = timeLogs.stream()
                .mapToDouble(TimeLog::getDuration)
                .sum();
        
        goal.setCurrentValue(totalHours);
        
        if (goal.getCurrentValue() >= goal.getTargetValue()) {
            goal.setStatus(Goal.GoalStatus.COMPLETED);
        } else {
            goal.setStatus(Goal.GoalStatus.ACTIVE);
        }
        
        goalRepository.save(goal);
    }
    
    public void deleteGoal(Long id) {
        goalRepository.deleteById(id);
    }
    
    public List<Goal> getAllGoals(Long userId) {
        return goalRepository.findByUserId(userId);
    }
    
    public List<Goal> getCompletedGoals(Long userId) {
        return goalRepository.findByUserIdAndStatus(userId, Goal.GoalStatus.COMPLETED);
    }
}