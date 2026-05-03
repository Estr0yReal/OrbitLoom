package com.orbitloom.repository;

import com.orbitloom.entity.TimeLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface TimeLogRepository extends JpaRepository<TimeLog, Long> {
    List<TimeLog> findByUserId(Long userId);
    List<TimeLog> findByGoalId(Long goalId);
    List<TimeLog> findByGoalIdAndStartTimeBetween(Long goalId, LocalDateTime start, LocalDateTime end);
    List<TimeLog> findByUserIdAndStartTimeBetween(Long userId, LocalDateTime start, LocalDateTime end);
}