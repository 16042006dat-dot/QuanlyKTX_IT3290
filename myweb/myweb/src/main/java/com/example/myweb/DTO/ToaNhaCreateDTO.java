package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class ToaNhaCreateDTO {

    @NotBlank(message = "Tên tòa nhà không được để trống")
    private String tenToa;

    @NotNull(message = "Số tầng không được để trống")
    @Min(value = 1, message = "Số tầng phải >= 1")
    private Integer soTang;

    @NotNull(message = "Ngày bắt đầu không được để trống")
    private LocalDate ngayBD;

    @NotNull(message = "Mã nhân viên quản lý không được để trống")
    private Integer maNvQuanLy;
}