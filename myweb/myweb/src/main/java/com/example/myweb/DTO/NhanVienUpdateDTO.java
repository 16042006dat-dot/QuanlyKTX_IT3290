package com.example.myweb.DTO;

import lombok.Data;
import java.util.List;

@Data
public class NhanVienUpdateDTO {
    private String fullName;
    private String chucVu;
    private Integer maNguoiPhuTrach;
    private List<String> soDienThoais;
}