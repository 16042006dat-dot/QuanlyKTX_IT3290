package com.example.myweb.Entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "feedback")
public class PhanHoi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "feedback_id")
    private Integer feedbackId;

    @ManyToOne
    @JoinColumn(name = "student_id")
    @JsonIgnoreProperties({"contracts", "account", "receipts", "phoneNumbers", "room"})
    private Student student;

    // Loại phản hồi: "Vệ sinh" / "CSVC" / "An ninh"
    @Column(name = "category", nullable = false)
    private String category;

    @Column(name = "content", length = 1000, nullable = false)
    private String content;

    // Trạng thái xử lý: "Chưa xử lý" / "Đang xử lý" / "Đã xử lý"
    @Column(name = "status")
    private String status;

    // CSKH giao cho nhân viên xử lý
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_staff_id")
    @JsonIgnoreProperties({"subordinates", "supervisor", "buildings", "phoneNumbers", "account"})
    private NhanVien assignedStaff;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "material_cost")
    private Double materialCost;

    @Column(name = "repair_note", length = 1000)
    private String repairNote;

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.status == null) {
            this.status = "Chưa xử lý";
        }
    }
}
