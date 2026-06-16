package com.example.myweb.Controller;

import com.example.myweb.DTO.StudentPaymentDTO;
import com.example.myweb.DTO.StudentPaymentView;
import com.example.myweb.Repository.StudentRepository;
import com.example.myweb.Service.ReportService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reports")
@CrossOrigin("*")
public class ReportController {

    private final StudentRepository studentRepository;
    private final ReportService reportService;

    public ReportController(StudentRepository studentRepository, ReportService reportService) {
        this.studentRepository = studentRepository;
        this.reportService = reportService;
    }

    // Toan bo cong no/thanh toan - doc tu VIEW (dung INDEX)
    @GetMapping("/student-payment")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    public List<StudentPaymentView> getAllPaymentSummary() {
        return studentRepository.findPaymentSummary();
    }

    // Bao cao 1 sinh vien - goi PROC
    @GetMapping("/student-payment/{studentId}")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    public List<StudentPaymentDTO> getPaymentReport(@PathVariable String studentId) {
        return reportService.getPaymentReport(studentId);
    }
}
