package com.example.myweb.DTO;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PhanHoiCommentDTO {
    private Integer id;
    private Integer feedbackId;
    private String senderType;
    private Integer senderId;
    private String senderName;
    private String content;
    private LocalDateTime createdAt;
}
