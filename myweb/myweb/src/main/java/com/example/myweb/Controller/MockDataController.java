package com.example.myweb.Controller;

import com.example.myweb.Entity.*;
import com.example.myweb.Repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@RestController
@RequestMapping("/api/mock")
public class MockDataController {

    @Autowired private ToaNhaRepository toaNhaRepository;
    @Autowired private RoomRepository roomRepository;
    @Autowired private StudentRepository studentRepository;
    @Autowired private AccountRepository accountRepository;
    @Autowired private ThietBiRepository thietBiRepository;
    @Autowired private HoaDonRepository hoaDonRepository;
    @Autowired private PhieuThuRepository phieuThuRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @GetMapping("/generate")
    @Transactional
    public String generateMockData() {
        try {
            Random rand = new Random();
            
            // 1. Tạo 2 Tòa nhà
            List<ToaNha> buildings = new ArrayList<>();
            for (int i = 1; i <= 2; i++) {
                ToaNha b = new ToaNha();
                b.setBuildingName("Tòa MOCK " + (i == 1 ? "A1" : "B1"));
                b.setFloorCount(5);
                b.setStartDate(LocalDate.now().minusYears(5));
                buildings.add(toaNhaRepository.save(b));
            }

            // 2. Tạo 10 Phòng cho mỗi tòa nhà
            List<Room> rooms = new ArrayList<>();
            for (ToaNha b : buildings) {
                for (int i = 1; i <= 5; i++) {
                    Room r = new Room();
                    r.setRoomName(b.getBuildingName() + "-" + (100 + i));
                    r.setBuilding(b);
                    r.setCapacity(4);
                    r.setPrice(1500000.0);
                    r.setStatus("Trống");
                    rooms.add(roomRepository.save(r));
                }
            }

            // 3. Tạo 20 Sinh viên
            List<Student> students = new ArrayList<>();
            for (int i = 1; i <= 20; i++) {
                String username = "student" + (20250000 + i);

                Student s = new Student();
                s.setStudentId(username);
                s.setFullName("Sinh Viên Thử Nghiệm " + i);
                s.setGender(i % 2 == 0 ? "Nam" : "Nữ");
                s.setBirthDate(LocalDate.of(2003, 1 + rand.nextInt(12), 1 + rand.nextInt(28)));
                s.setAddress("Hà Nội");
                s.setIdCard("00109900" + (1000 + i));
                s.setClassName("CNTT 1");
                s.setCourse("K68");
                s.setMajor("Công nghệ thông tin");
                
                // Gán ngẫu nhiên vào phòng
                Room r = rooms.get(rand.nextInt(rooms.size()));
                s.setRoom(r);
                s.setEmail(username + "@sv.hust.edu.vn");
                s.setPhone("09" + (10000000 + rand.nextInt(90000000)));

                s = studentRepository.save(s); // Save student first

                Account acc = new Account();
                acc.setUsername(username);
                acc.setPassword(passwordEncoder.encode("123456"));
                acc.setRole("USER");
                acc.setDeleted(false);
                acc.setStudent(s); // Set foreign key to student
                acc = accountRepository.save(acc); // Save account

                s.setAccount(acc);
                students.add(s);
            }

            // 4. Tạo 40 Thiết bị
            String[] equipmentTypes = {"Điều hòa", "Quạt trần", "Giường", "Tủ quần áo", "Bàn học"};
            for (Room r : rooms) {
                for (String eqType : equipmentTypes) {
                    ThietBi tb = new ThietBi();
                    tb.setEquipmentName(eqType);
                    tb.setRoom(r);
                    tb.setStatus("Đang sử dụng");
                    tb.setProvidedDate(LocalDate.now().minusDays(rand.nextInt(365)));
                    thietBiRepository.save(tb);
                }
            }

            // 5. Tạo 20 Hóa đơn và Phiếu thu
            for (int i = 1; i <= 20; i++) {
                Room r = rooms.get(rand.nextInt(rooms.size()));
                
                HoaDon hd = new HoaDon();
                hd.setRoom(r);
                hd.setIssueDate(LocalDate.now().minusDays(rand.nextInt(30)));
                hd.setWaterUsage(10.0 + rand.nextInt(20));
                hd.setElectricityUsage(50.0 + rand.nextInt(100));
                hd.setStatus("PENDING");
                hd = hoaDonRepository.save(hd);
                
                Student s = students.get(rand.nextInt(students.size()));
                PhieuThu pt = new PhieuThu();
                pt.setInvoice(hd);
                pt.setStudent(s);
                pt.setAmountDue(1500000.0 + (hd.getWaterUsage() * 10000) + (hd.getElectricityUsage() * 3000));
                
                int statusRand = rand.nextInt(3);
                if (statusRand == 0) {
                    pt.setStatus("PENDING");
                } else if (statusRand == 1) {
                    pt.setStatus("PAID");
                    pt.setPaymentDate(LocalDate.now().minusDays(rand.nextInt(10)));
                } else {
                    pt.setStatus("OVERDUE");
                }
                phieuThuRepository.save(pt);
            }

            return "Tạo thành công 20 dữ liệu mẫu cho Sinh viên, Tòa nhà, Thiết bị, Hóa đơn!";
        } catch (Exception e) {
            e.printStackTrace();
            java.io.StringWriter sw = new java.io.StringWriter();
            e.printStackTrace(new java.io.PrintWriter(sw));
            return "Lỗi: " + e.getMessage() + "\n" + sw.toString();
        }
    }
}
