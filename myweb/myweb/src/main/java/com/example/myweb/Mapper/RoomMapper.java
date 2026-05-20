package com.example.myweb.Mapper;

import com.example.myweb.Entity.Room;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = {StudentMapper.class})
public interface RoomMapper {

    @Mapping(target = "soLuongSinhVienHienTai", expression = "java(room.getStudents() != null ? room.getStudents().size() : 0)")
    RoomSummaryDTO toSummaryDTO(Room room);

    @Mapping(target = "students", source = "students")
    RoomDetailDTO toDetailDTO(Room room);

    @Mapping(target = "students", ignore = true)
    @Mapping(target = "hopDongs", ignore = true)
    @Mapping(target = "toaNha", ignore = true)
    @Mapping(target = "hoaDons", ignore = true)
    @Mapping(target = "thietBis", ignore = true)
    Room toEntity(RoomCreateDTO dto);

    @Mapping(target = "maPhong", ignore = true)
    @Mapping(target = "students", ignore = true)
    @Mapping(target = "hopDongs", ignore = true)
    @Mapping(target = "toaNha", ignore = true)
    @Mapping(target = "hoaDons", ignore = true)
    @Mapping(target = "thietBis", ignore = true)
    void updateEntityFromDTO(RoomCreateDTO dto, @MappingTarget Room room);
}