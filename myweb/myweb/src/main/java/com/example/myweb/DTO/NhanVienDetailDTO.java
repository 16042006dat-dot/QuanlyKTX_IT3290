package com.example.myweb.DTO;

import lombok.Data;
import java.util.List;

@Data
public class NhanVienDetailDTO {
    private Integer staffId;
    private String fullName;
    private String position;
    private NhanVienSummaryDTO supervisor;
    private List<NhanVienSummaryDTO> subordinates;
    private List<ToaNhaSummaryDTO> buildings;
    private List<String> phoneNumbers;
    private Integer assignedBuildingId;   // Tòa nhà trực thuộc (BAOVE/VESINH/BAODUONG/THUNGAN)
    private String assignedBuildingName;
}
