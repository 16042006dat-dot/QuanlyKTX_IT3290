package com.example.myweb.Entity;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "phan_hoi_comment")
public class PhanHoiComment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "feedback_id", nullable = false)
    private PhanHoi phanHoi;

    @Column(name = "sender_type", nullable = false, length = 50)
    private String senderType; // "STUDENT" hoặc role của staff ví dụ "CSKH", "QUANLY"

    @Column(name = "sender_id", nullable = false)
    private Integer senderId;

    @Column(name = "sender_name", length = 100)
    private String senderName;

    @Column(name = "content", columnDefinition = "TEXT", nullable = false)
    private String content;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
