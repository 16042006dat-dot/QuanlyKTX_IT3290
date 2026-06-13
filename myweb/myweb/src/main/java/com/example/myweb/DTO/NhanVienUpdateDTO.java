package com.example.myweb.DTO;

import lombok.Data;
import java.util.List;

@Data
public class NhanVienUpdateDTO {
    private String fullName;
    private String position;
    private Integer supervisorId;
    private List<String> phoneNumbers;
}
