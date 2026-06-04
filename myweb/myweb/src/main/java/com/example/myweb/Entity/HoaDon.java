package com.example.myweb.Entity;

import jakarta.persistence.*;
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
@Table(name = "invoice")
public class HoaDon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "invoice_id")
    private Integer invoiceId;

    @Column(name = "issue_date", nullable = false)
    private LocalDate issueDate;

    @Column(name = "status")
    private String status; // PENDING, PAID, CANCELLED

    @Column(name = "water_usage")
    private Double waterUsage;

    @Column(name = "electricity_usage")
    private Double electricityUsage;

    @ManyToOne
    @JoinColumn(name = "room_id")
    private Room room;

    @OneToMany(mappedBy = "invoice", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<PhieuThu> receipts = new ArrayList<>();

    public void addReceipt(PhieuThu receipt) {
        receipts.add(receipt);
        receipt.setInvoice(this);
    }

    public void removeReceipt(PhieuThu receipt) {
        receipts.remove(receipt);
        receipt.setInvoice(null);
    }
}
