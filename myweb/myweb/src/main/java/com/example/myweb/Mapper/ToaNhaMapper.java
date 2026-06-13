package com.example.myweb.Mapper;

import com.example.myweb.Entity.ToaNha;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = {RoomMapper.class})
public interface ToaNhaMapper {

    @Mapping(target = "managerName", source = "manager.fullName")
    @Mapping(target = "roomCount", expression = "java(toaNha.getRooms() != null ? toaNha.getRooms().size() : 0)")
    ToaNhaSummaryDTO toSummaryDTO(ToaNha toaNha);

    @Mapping(target = "managerName", source = "manager.fullName")
    @Mapping(target = "managerId", source = "manager.staffId")
    @Mapping(target = "rooms", source = "rooms")
    ToaNhaDetailDTO toDetailDTO(ToaNha toaNha);

    @Mapping(target = "buildingId", ignore = true)
    @Mapping(target = "manager", ignore = true)
    @Mapping(target = "rooms", ignore = true)
    ToaNha toEntity(ToaNhaCreateDTO dto);

    @Mapping(target = "buildingId", ignore = true)
    @Mapping(target = "manager", ignore = true)
    @Mapping(target = "rooms", ignore = true)
    void updateEntity(ToaNhaCreateDTO dto, @MappingTarget ToaNha toaNha);
}
