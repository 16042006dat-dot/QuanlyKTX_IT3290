package com.example.myweb.Entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "contract")
public class HopDong {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "contract_id")
    private Integer contractId;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "deposit")
    private Double deposit;

    @Column(name = "status")
    private String status;

    @ManyToOne
    @JoinColumn(name = "student_id")
    @JsonIgnoreProperties({"room", "contracts", "account", "receipts", "phoneNumbers", "parent"})
    private Student student;

    @ManyToOne
    @JoinColumn(name = "room_id")
    @JsonIgnoreProperties({"students", "contracts", "building", "invoices", "equipments"})
    private Room room;
}
