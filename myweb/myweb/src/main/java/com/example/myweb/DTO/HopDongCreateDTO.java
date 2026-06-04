package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class HopDongCreateDTO {

    @NotNull(message = "Mã hợp đồng không được để trống")
    private Integer contractId;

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
