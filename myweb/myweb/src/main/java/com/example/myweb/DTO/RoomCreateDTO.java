package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RoomCreateDTO {

    private Integer roomId; // Tự động tăng, không cần nhập

    @NotBlank(message = "Tên phòng không được để trống")
    private String roomName;

    @NotNull(message = "Sức chứa không được để trống")
    @Min(value = 1, message = "Sức chứa tối thiểu là 1")
    private Integer capacity;

    @NotNull(message = "Giá phòng không được để trống")
    @Positive(message = "Giá phòng phải lớn hơn 0")
    private Double price;

    @NotBlank(message = "Tình trạng không được để trống")
    private String status;

    private Integer buildingId;
}
