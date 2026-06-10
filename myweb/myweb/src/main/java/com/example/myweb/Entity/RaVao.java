package com.example.myweb.Entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "ra_vao")
public class RaVao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "record_id")
    private Integer recordId;

    // "Ra" hoặc "Vào"
    @Column(name = "type", nullable = false)
    private String type;

    @Column(name = "person_name", nullable = false)
    private String personName;

    @Column(name = "vehicle_plate")
    private String vehiclePlate;

    @Column(name = "reason")
    private String reason;

    @Column(name = "record_time")
    private LocalDateTime recordTime;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "building_id")
    private ToaNha building;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recorded_by")
    private NhanVien recordedBy;

    @PrePersist
    public void onCreate() {
        if (this.recordTime == null) {
            this.recordTime = LocalDateTime.now();
        }
    }
}
