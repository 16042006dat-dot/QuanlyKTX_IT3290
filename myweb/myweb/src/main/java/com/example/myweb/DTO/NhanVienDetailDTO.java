package com.example.myweb.DTO;

import lombok.Data;
import java.util.List;

@Data
public class NhanVienDetailDTO {
    private Integer maNv;
    private String fullName;
    private String chucVu;
    private NhanVienSummaryDTO nguoiPhuTrach;
    private List<NhanVienSummaryDTO> nhanVienCapDuoi;
    private List<ToaNhaSummaryDTO> toaNhas;
    private List<String> soDienThoais;
}