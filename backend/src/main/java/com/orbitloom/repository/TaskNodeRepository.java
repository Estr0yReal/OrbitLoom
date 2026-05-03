package com.orbitloom.repository;

import com.orbitloom.entity.TaskNode;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskNodeRepository extends JpaRepository<TaskNode, Long> {
}