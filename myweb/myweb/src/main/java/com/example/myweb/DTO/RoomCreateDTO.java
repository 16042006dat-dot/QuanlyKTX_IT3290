package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RoomCreateDTO {

    @NotNull(message = "Mã phòng không được để trống")
    private Integer maPhong;

    @NotBlank(message = "Tên phòng không được để trống")
    private String tenPhong;

    @NotNull(message = "Sức chứa không được để trống")
    @Min(value = 1, message = "Sức chứa tối thiểu là 1")
    private Integer sucChua;

    @NotNull(message = "Giá phòng không được để trống")
    @Positive(message = "Giá phòng phải lớn hơn 0")
    private Double giaPhong;

    @NotBlank(message = "Tình trạng không được để trống")
    private String tinhTrang;
}