package com.example.myweb.DTO;

import lombok.Data;

@Data
public class ToaNhaFilterDTO {
    private Integer searchBuildingId;
    private String searchBuildingName;
    private String managerName;

    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "buildingId";
    private String sortDir = "asc";
}
