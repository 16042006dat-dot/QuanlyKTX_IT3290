package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class HopDongRequestDTO {

    @NotNull(message = "Mã phòng không được để trống")
    private Integer roomId;

    @NotNull(message = "Ngày bắt đầu không được để trống")
    private LocalDate startDate;

    @NotNull(message = "Ngày kết thúc không được để trống")
    private LocalDate endDate;

    @PositiveOrZero(message = "Tiền cọc phải >= 0")
    private Double deposit;
}
