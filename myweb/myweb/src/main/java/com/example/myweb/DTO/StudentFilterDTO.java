package com.example.myweb.DTO;

import lombok.Data;

@Data
public class StudentFilterDTO {
    private String searchName;
    private String searchStudentId;
    private Integer searchRoomId;
    private String searchClass;
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "studentId";
    private String sortDir = "asc";
}
