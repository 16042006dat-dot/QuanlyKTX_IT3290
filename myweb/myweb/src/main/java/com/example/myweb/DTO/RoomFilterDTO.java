package com.example.myweb.DTO;

import lombok.Data;

@Data
public class RoomFilterDTO {
    private String searchRoomName;
    private Integer searchRoomId;
    private Double minPrice;
    private Double maxPrice;
    private String status;
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "roomId";
    private String sortDir = "asc";
}
