package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class PhuHuynhCreateDTO {

    @NotNull(message = "Mã phụ huynh không được để trống")
    private Integer parentId;

    @NotBlank(message = "Họ tên không được để trống")
    private String fullName;

    private String address;
    private String occupation;

    private List<String> phoneNumbers;
}
