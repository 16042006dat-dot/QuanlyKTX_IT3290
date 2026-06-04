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
                .filter(h -> "Hiệu lực".equals(h.getTrangThai()))
                .count();

        long totalBills = hoaDonRepo.count();
        long pendingBills = hoaDonRepo.findAll().stream()
                .filter(h -> !"PAID".equals(h.getTrangThaiHoaDon()))
                .count();

        double totalRevenue = sumPaidPhieuThu(phieuThuRepo.findAll());

        return new DashboardStatsDTO(totalStudents, totalRooms, activeRooms, emptyRooms,
                activeContracts, totalBills, pendingBills, totalRevenue);
    }

    @Transactional(readOnly = true)
    public List<MonthlyRevenueDTO> getMonthlyRevenue(int months) {
        if (months <= 0 || months > 24) months = 6;

        List<PhieuThu> paidPhieus = phieuThuRepo.findAll().stream()
                .filter(p -> "PAID".equals(p.getTrangThaiPhieuThu()) && p.getNgayDong() != null)
                .toList();

        YearMonth now = YearMonth.now();
        List<MonthlyRevenueDTO> result = new ArrayList<>();
        for (int i = months - 1; i >= 0; i--) {
            YearMonth ym = now.minusMonths(i);
            final int year = ym.getYear();
            final int month = ym.getMonthValue();
            double revenue = paidPhieus.stream()
                    .filter(p -> {
                        LocalDate d = p.getNgayDong();
                        return d.getYear() == year && d.getMonthValue() == month;
                    })
                    .mapToDouble(p -> p.getSoTienPhaiDong() != null ? p.getSoTienPhaiDong() : 0.0)
                    .sum();
            result.add(new MonthlyRevenueDTO(year, month, revenue));
        }
        return result;
    }

    private double sumPaidPhieuThu(List<PhieuThu> phieus) {
        return phieus.stream()
                .filter(p -> "PAID".equals(p.getTrangThaiPhieuThu()))
                .mapToDouble(p -> p.getSoTienPhaiDong() != null ? p.getSoTienPhaiDong() : 0.0)
                .sum();
    }
}
