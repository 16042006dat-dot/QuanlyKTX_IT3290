package com.example.myweb.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DashboardStatsDTO {
    private long totalStudents;
    private long totalRooms;
    private long activeRooms;
    private long emptyRooms;
    private long activeContracts;
    private long totalBills;
    private long pendingBills;
    private double totalRevenue;
}
