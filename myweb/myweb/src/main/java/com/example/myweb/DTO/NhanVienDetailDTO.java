package com.example.myweb.DTO;

import lombok.Data;
import java.util.List;

@Data
public class NhanVienDetailDTO {
    private Integer maNv;
    private String hoNv;
    private String tenDemNv;
    private String tenNv;
    private String fullName;
    private String chucVu;
    private NhanVienSummaryDTO nguoiPhuTrach;  // Thông tin người quản lý
    private List<NhanVienSummaryDTO> nhanVienCapDuoi;  // Danh sách cấp dưới
    private List<ToaNhaSummaryDTO> toaNhas;  // Danh sách tòa nhà quản lý
    private List<String> soDienThoais;
}