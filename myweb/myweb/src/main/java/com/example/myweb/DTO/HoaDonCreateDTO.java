package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class HoaDonCreateDTO {

    @NotNull(message = "Ngày lập không được để trống")
    private LocalDate issueDate;

    private String status;

    @PositiveOrZero(message = "Số nước phải >= 0")
    private Double waterUsage;

    @PositiveOrZero(message = "Số điện phải >= 0")
    private Double electricityUsage;

    @NotNull(message = "Mã phòng không được để trống")
    private Integer roomId;
}
