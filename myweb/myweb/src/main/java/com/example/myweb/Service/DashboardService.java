package com.example.myweb.Service;

import com.example.myweb.DTO.DashboardStatsDTO;
import com.example.myweb.DTO.MonthlyRevenueDTO;
import com.example.myweb.Entity.PhieuThu;
import com.example.myweb.Entity.Account;
import com.example.myweb.Entity.ToaNha;
import com.example.myweb.Entity.Room;
import com.example.myweb.Entity.HopDong;
import com.example.myweb.Entity.HoaDon;
import com.example.myweb.Repository.HoaDonRepository;
import com.example.myweb.Repository.HopDongRepository;
import com.example.myweb.Repository.PhieuThuRepository;
import com.example.myweb.Repository.RoomRepository;
import com.example.myweb.Repository.StudentRepository;
import com.example.myweb.Repository.AccountRepository;
import org.springframework.security.core.context.SecurityContextHolder;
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
    private final AccountRepository accountRepo;

    public DashboardService(StudentRepository studentRepo,
                            RoomRepository roomRepo,
                            HopDongRepository hopDongRepo,
                            HoaDonRepository hoaDonRepo,
                            PhieuThuRepository phieuThuRepo,
                            AccountRepository accountRepo) {
        this.studentRepo = studentRepo;
        this.roomRepo = roomRepo;
        this.hopDongRepo = hopDongRepo;
        this.hoaDonRepo = hoaDonRepo;
        this.phieuThuRepo = phieuThuRepo;
        this.accountRepo = accountRepo;
    }

    @Transactional(readOnly = true)
    public DashboardStatsDTO getStats() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        Account account = accountRepo.findById(username).orElse(null);

        List<Room> allRooms = roomRepo.findAll();
        List<HopDong> allContracts = hopDongRepo.findAll();
        List<HoaDon> allBills = hoaDonRepo.findAll();
        List<PhieuThu> allReceipts = phieuThuRepo.findAll();

        if (account != null && "QUANLY".equals(account.getRole()) && account.getStaff() != null) {
            List<ToaNha> managedBuildings = account.getStaff().getBuildings();

            List<Room> myRooms = allRooms.stream()
                    .filter(r -> r.getBuilding() != null && managedBuildings.contains(r.getBuilding()))
                    .toList();

            long totalRooms = myRooms.size();
            long totalStudents = myRooms.stream()
                    .mapToLong(r -> r.getStudents() != null ? r.getStudents().size() : 0)
                    .sum();

            long activeRooms = myRooms.stream()
                    .filter(r -> r.getStudents() != null && !r.getStudents().isEmpty())
                    .count();
            long emptyRooms = totalRooms - activeRooms;

            List<HopDong> myContracts = allContracts.stream()
                    .filter(h -> h.getRoom() != null && h.getRoom().getBuilding() != null && managedBuildings.contains(h.getRoom().getBuilding()))
                    .toList();

            long activeContracts = myContracts.stream()
                    .filter(h -> "ACTIVE".equals(h.getStatus()) || "Hiệu lực".equals(h.getStatus()))
                    .count();

            List<HoaDon> myBills = allBills.stream()
                    .filter(b -> b.getRoom() != null && b.getRoom().getBuilding() != null && managedBuildings.contains(b.getRoom().getBuilding()))
                    .toList();

            long totalBills = myBills.size();
            long pendingBills = myBills.stream()
                    .filter(h -> !"PAID".equals(h.getStatus()))
                    .count();

            List<PhieuThu> myReceipts = allReceipts.stream()
                    .filter(p -> p.getInvoice() != null && p.getInvoice().getRoom() != null && p.getInvoice().getRoom().getBuilding() != null && managedBuildings.contains(p.getInvoice().getRoom().getBuilding()))
                    .toList();

            double totalRevenue = sumPaidReceipts(myReceipts);

            return new DashboardStatsDTO(totalStudents, totalRooms, activeRooms, emptyRooms,
                    activeContracts, totalBills, pendingBills, totalRevenue);
        }

        long totalStudents = studentRepo.count();
        long totalRooms = allRooms.size();

        long activeRooms = allRooms.stream()
                .filter(r -> r.getStudents() != null && !r.getStudents().isEmpty())
                .count();
        long emptyRooms = totalRooms - activeRooms;

        long activeContracts = allContracts.stream()
                .filter(h -> "ACTIVE".equals(h.getStatus()) || "Hiệu lực".equals(h.getStatus()))
                .count();

        long totalBills = allBills.size();
        long pendingBills = allBills.stream()
                .filter(h -> !"PAID".equals(h.getStatus()))
                .count();

        double totalRevenue = sumPaidReceipts(allReceipts);

        return new DashboardStatsDTO(totalStudents, totalRooms, activeRooms, emptyRooms,
                activeContracts, totalBills, pendingBills, totalRevenue);
    }

    @Transactional(readOnly = true)
    public List<MonthlyRevenueDTO> getMonthlyRevenue(int months) {
        if (months <= 0 || months > 24) months = 6;

        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        Account account = accountRepo.findById(username).orElse(null);

        List<PhieuThu> allReceipts = phieuThuRepo.findAll();

        if (account != null && "QUANLY".equals(account.getRole()) && account.getStaff() != null) {
            List<ToaNha> managedBuildings = account.getStaff().getBuildings();
            allReceipts = allReceipts.stream()
                    .filter(p -> p.getInvoice() != null && p.getInvoice().getRoom() != null && p.getInvoice().getRoom().getBuilding() != null && managedBuildings.contains(p.getInvoice().getRoom().getBuilding()))
                    .toList();
        }

        List<PhieuThu> paidReceipts = allReceipts.stream()
                .filter(p -> "PAID".equals(p.getStatus()) && p.getPaymentDate() != null)
                .toList();

        YearMonth now = YearMonth.now();
        List<MonthlyRevenueDTO> result = new ArrayList<>();
        for (int i = months - 1; i >= 0; i--) {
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
