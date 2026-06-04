package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class HopDongFilterDTO {
    private Integer searchContractId;
    private String searchStudentName;
    private String searchStudentId;
    private Integer searchRoomId;
    private LocalDate searchStartDate;
    private LocalDate searchEndDate;
    private String status;
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "contractId";
    private String sortDir = "asc";
}
