package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class HopDongCreateDTO {

    @NotNull(message = "Mã hợp đồng không được để trống")
    private Integer maHopDong;

    @NotNull(message = "Ngày bắt đầu không được để trống")
    private LocalDate ngayBatDau;

    @NotNull(message = "Ngày kết thúc không được để trống")
    private LocalDate ngayKetThuc;

    @PositiveOrZero(message = "Tiền cọc phải >= 0")
    private Double tienCoc;

    @NotBlank(message = "Trạng thái không được để trống")
    private String trangThai;

    @NotBlank(message = "MSSV không được để trống")
    private String studentMssv;

    @NotNull(message = "Mã phòng không được để trống")
    private Integer roomMaPhong;
}