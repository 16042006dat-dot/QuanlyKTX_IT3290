package com.example.myweb.DTO;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PhanHoiCommentCreateDTO {
    @NotBlank(message = "Nội dung không được để trống")
    private String content;
}
