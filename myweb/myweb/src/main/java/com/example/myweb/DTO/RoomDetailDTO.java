package com.example.myweb.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RoomDetailDTO {
    private Integer maPhong;
    private String tenPhong;
    private Integer sucChua;
    private Double giaPhong;
    private String tinhTrang;
    private List<StudentSummaryDTO> students;
}