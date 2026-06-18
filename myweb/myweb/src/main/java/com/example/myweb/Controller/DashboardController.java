package com.example.myweb.Controller;

import com.example.myweb.DTO.DashboardStatsDTO;
import com.example.myweb.DTO.MonthlyRevenueDTO;
import com.example.myweb.Service.DashboardService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/dashboard")
@CrossOrigin("*")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_QUANLY', 'ROLE_THUNGAN')")
    public DashboardStatsDTO getStats() {
        return service.getStats();
    }

    @GetMapping("/monthly-revenue")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_QUANLY', 'ROLE_THUNGAN')")
    public List<MonthlyRevenueDTO> getMonthlyRevenue(@RequestParam(defaultValue = "6") int months) {
        return service.getMonthlyRevenue(months);
    }
}