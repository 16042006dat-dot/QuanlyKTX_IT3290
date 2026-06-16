package com.example.myweb.Entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "student")
public class Student {

    @Id
    @Column(name = "student_id")
    private String studentId;

    @Column(name = "full_name")
    private String fullName;

    @Column(name = "class_name")
    private String className;

    @Column(name = "birth_date")
    private LocalDate birthDate;

    @Column(name = "gender")
    private String gender;

    @Column(name = "address", length = 500)
    private String address;

    @Column(name = "phone")
    private String phone;

    @Column(name = "email")
    private String email;

    // Ảnh đại diện lưu dưới dạng data URL base64
    @Lob
    @Column(name = "avatar_url")
    private String avatarUrl;

    // ===== Thông tin cá nhân bổ sung =====
    @Column(name = "id_card")
    private String idCard;            // CMND/CCCD

    @Column(name = "ethnicity")
    private String ethnicity;         // Dân tộc

    @Column(name = "priority_group")
    private String priorityGroup;     // Đối tượng ưu tiên

    // ===== Lớp học / ngành trúng tuyển =====
    @Column(name = "major")
    private String major;             // Tên ngành trúng tuyển

    @Column(name = "major_code")
    private String majorCode;         // Mã ngành trúng tuyển

    @Column(name = "course")
    private String course;            // Khóa (vd K70)

    // ===== Hộ khẩu =====
    @Column(name = "province")
    private String province;          // Tỉnh/Thành phố

    @Column(name = "district")
    private String district;          // Quận/Huyện

    @Column(name = "ward")
    private String ward;              // Xã/Phường/Thị trấn

    @Column(name = "contact_info")
    private String contactInfo;       // Thông tin liên lạc

    // ===== Thông tin nhân thân - Bố =====
    @Column(name = "father_name")
    private String fatherName;

    @Column(name = "father_birth_year")
    private Integer fatherBirthYear;

    @Column(name = "father_phone")
    private String fatherPhone;

    @Column(name = "father_address")
    private String fatherAddress;

    // ===== Thông tin nhân thân - Mẹ =====
    @Column(name = "mother_name")
    private String motherName;

    @Column(name = "mother_birth_year")
    private Integer motherBirthYear;

    @Column(name = "mother_phone")
    private String motherPhone;

    @Column(name = "mother_address")
    private String motherAddress;

    @ManyToOne
    @JoinColumn(name = "room_id")
    @JsonIgnoreProperties("students")
    private Room room;

    @OneToMany(mappedBy = "student", cascade = CascadeType.REMOVE)
    @JsonIgnoreProperties("student")
    private List<HopDong> contracts = new ArrayList<>();

    @OneToOne(mappedBy = "student", cascade = CascadeType.REMOVE)
    @JsonIgnoreProperties("student")
    private Account account;

    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL)
    private List<PhieuThu> receipts = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "student_phone", joinColumns = @JoinColumn(name = "student_id"))
    @Column(name = "phone")
    private List<String> phoneNumbers = new ArrayList<>();

    // Helper method đồng bộ 2 chiều với Room
    public void setRoom(Room newRoom) {
        if (this.room != null) {
            this.room.getStudents().remove(this);
        }
        this.room = newRoom;
        if (newRoom != null && !newRoom.getStudents().contains(this)) {
            newRoom.getStudents().add(this);
        }
    }
}
