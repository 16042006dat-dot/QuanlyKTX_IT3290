package com.example.myweb.Service;

import com.example.myweb.DTO.DashboardStatsDTO;
import com.example.myweb.DTO.MonthlyRevenueDTO;
import com.example.myweb.Entity.PhieuThu;
import com.example.myweb.Repository.HoaDonRepository;
import com.example.myweb.Repository.HopDongRepository;
import com.example.myweb.Repository.PhieuThuRepository;
import com.example.myweb.Repository.RoomRepository;
import com.example.myweb.Repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;

@Service
public class DashboardService {

    private final StudentRepository studentRepo;
    private final RoomRepository roomRepo;
    private final HopDongRepository hopDongRepo;
    private final HoaDonRepository hoaDonRepo;
    private final PhieuThuRepository phieuThuRepo;

    public DashboardService(StudentRepository studentRepo,
                            RoomRepository roomRepo,
                            HopDongRepository hopDongRepo,
                            HoaDonRepository hoaDonRepo,
                            PhieuThuRepository phieuThuRepo) {
        this.studentRepo = studentRepo;
        this.roomRepo = roomRepo;
        this.hopDongRepo = hopDongRepo;
        this.hoaDonRepo = hoaDonRepo;
        this.phieuThuRepo = phieuThuRepo;
    }

    @Transactional(readOnly = true)
    public DashboardStatsDTO getStats() {
        long totalStudents = studentRepo.count();
        long totalRooms = roomRepo.count();

        long activeRooms = roomRepo.findAll().stream()
                .filter(r -> r.getStudents() != null && !r.getStudents().isEmpty())
                .count();
        long emptyRooms = totalRooms - activeRooms;

        long activeContracts = hopDongRepo.findAll().stream()
                .filter(h -> "ACTIVE".equals(h.getStatus()) || "Hiệu lực".equals(h.getStatus()))
                .count();

        long totalBills = hoaDonRepo.count();
        long pendingBills = hoaDonRepo.findAll().stream()
                .filter(h -> !"PAID".equals(h.getStatus()))
                .count();

        double totalRevenue = sumPaidReceipts(phieuThuRepo.findAll());

        return new DashboardStatsDTO(totalStudents, totalRooms, activeRooms, emptyRooms,
                activeContracts, totalBills, pendingBills, totalRevenue);
    }

    @Transactional(readOnly = true)
    public List<MonthlyRevenueDTO> getMonthlyRevenue(int months) {
        List<PhieuThu> paidReceipts = phieuThuRepo.findAll().stream()
                .filter(p -> "PAID".equals(p.getStatus()) && p.getPaymentDate() != null)
                .toList();

        YearMonth now = YearMonth.now();

        // Xac dinh so thang hien thi:
        //  - months <= 0 => "toan bo": tu thang co thanh toan som nhat den hien tai
        //  - nguoc lai    => dung so thang yeu cau (gioi han 24)
        int span;
        if (months <= 0) {
            YearMonth earliest = paidReceipts.stream()
                    .map(p -> YearMonth.from(p.getPaymentDate()))
                    .min(java.util.Comparator.naturalOrder())
                    .orElse(now);
            span = (int) java.time.temporal.ChronoUnit.MONTHS.between(earliest, now) + 1;
            if (span < 1) span = 1;
            if (span > 60) span = 60; // gioi han an toan
        } else {
            span = Math.min(months, 24);
        }

        List<MonthlyRevenueDTO> result = new ArrayList<>();
        for (int i = span - 1; i >= 0; i--) {
            YearMonth ym = now.minusMonths(i);
            final int year = ym.getYear();
            final int month = ym.getMonthValue();
            double revenue = paidReceipts.stream()
                    .filter(p -> {
                        LocalDate d = p.getPaymentDate();
                        return d.getYear() == year && d.getMonthValue() == month;
                    })
                    .mapToDouble(p -> p.getAmountDue() != null ? p.getAmountDue() : 0.0)
                    .sum();
            result.add(new MonthlyRevenueDTO(year, month, revenue));
        }
        return result;
    }

    private double sumPaidReceipts(List<PhieuThu> receipts) {
        return receipts.stream()
                .filter(p -> "PAID".equals(p.getStatus()))
                .mapToDouble(p -> p.getAmountDue() != null ? p.getAmountDue() : 0.0)
                .sum();
    }
}
