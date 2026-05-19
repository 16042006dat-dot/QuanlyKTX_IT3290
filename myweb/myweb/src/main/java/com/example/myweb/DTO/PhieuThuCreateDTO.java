package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class PhieuThuCreateDTO {

    @Positive(message = "Số tiền phải lớn hơn 0")
    private Double soTienPhaiDong;

    private String trangThaiPhieuThu;

    private LocalDate ngayDong;

    @NotBlank(message = "MSSV không được để trống")
    private String studentMssv;

    @NotNull(message = "Mã hóa đơn không được để trống")
    private Integer maHoaDon;
}