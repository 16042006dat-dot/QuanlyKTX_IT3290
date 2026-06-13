package com.example.myweb.Entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "staff")
public class NhanVien {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "staff_id")
    private Integer staffId;

    @Column(name = "full_name")
    private String fullName;

    @Column(name = "position")
    private String position;

    @ManyToOne
    @JoinColumn(name = "supervisor_id")
    private NhanVien supervisor;

    @OneToMany(mappedBy = "supervisor", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<NhanVien> subordinates = new ArrayList<>();

    @OneToMany(mappedBy = "manager")
    @JsonIgnore
    private List<ToaNha> buildings = new ArrayList<>();

    // Tòa nhà trực thuộc (dành cho BAOVE/VESINH/BAODUONG/THUNGAN — chỉ thuộc 1 tòa)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_building_id")
    @JsonIgnoreProperties({"manager", "rooms", "rooms"})
    private ToaNha assignedBuilding;

    @OneToOne(mappedBy = "staff", cascade = CascadeType.ALL)
    @JsonIgnore
    private Account account;

    @ElementCollection
    @CollectionTable(name = "staff_phone", joinColumns = @JoinColumn(name = "staff_id"))
    @Column(name = "phone")
    private List<String> phoneNumbers = new ArrayList<>();

    public void addSubordinate(NhanVien staff) {
        subordinates.add(staff);
        staff.setSupervisor(this);
    }

    public void addBuilding(ToaNha building) {
        buildings.add(building);
        building.setManager(this);
    }

    public void removeBuilding(ToaNha building) {
        buildings.remove(building);
        building.setManager(null);
    }
}
