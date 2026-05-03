package com.orbitloom.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GroupedTimeLogDTO {
    private LocalDate date;
    private String dailyTotal;
    private List<TimeLogDTO> entries;
}
