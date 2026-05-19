package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class HoaDonCreateDTO {

    @NotNull(message = "Ngày lập không được để trống")
    private LocalDate ngayLap;

    private String trangThaiHoaDon;

    @PositiveOrZero(message = "Số nước phải >= 0")
    private Double soNuoc;

    @PositiveOrZero(message = "Số điện phải >= 0")
    private Double soDien;

    @NotNull(message = "Mã phòng không được để trống")
    private Integer maPhong;
}