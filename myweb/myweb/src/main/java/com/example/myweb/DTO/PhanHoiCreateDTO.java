package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class PhanHoiCreateDTO {

    @NotBlank(message = "Vui lòng chọn loại phản hồi")
    @Pattern(regexp = "Vệ sinh|CSVC|An ninh", message = "Loại phản hồi không hợp lệ")
    private String category;

    @NotBlank(message = "Nội dung phản hồi không được để trống")
    @Size(max = 1000, message = "Nội dung không được vượt quá 1000 ký tự")
    private String content;
}
