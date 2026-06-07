package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class HopDongCreateDTO {

    private Integer contractId; // Tự động tăng, không cần nhập

    @NotNull(message = "Ngày bắt đầu không được để trống")
    private LocalDate startDate;

    @NotNull(message = "Ngày kết thúc không được để trống")
    private LocalDate endDate;

    @PositiveOrZero(message = "Tiền cọc phải >= 0")
    private Double deposit;

    @NotBlank(message = "Trạng thái không được để trống")
    private String status;

    @NotBlank(message = "MSSV không được để trống")
    private String studentId;

    @NotNull(message = "Mã phòng không được để trống")
    private Integer roomId;
}
