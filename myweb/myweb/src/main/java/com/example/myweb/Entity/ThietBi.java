package com.example.myweb.Entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "thiet_bi")
public class ThietBi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer maTb;

    private String tenTb;
    private LocalDate ngayTrangBi;
    private String tinhTrang;

    @ManyToOne
    @JoinColumn(name = "ma_phong")
    private Room room;
    
}