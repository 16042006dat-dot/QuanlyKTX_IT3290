package com.example.myweb.DTO;

import lombok.Data;
import java.util.List;

@Data
public class PhuHuynhDetailDTO {
    private Integer parentId;
    private String fullName;
    private String address;
    private String occupation;
    private List<StudentSummaryDTO> students;
    private List<String> phoneNumbers;
}
