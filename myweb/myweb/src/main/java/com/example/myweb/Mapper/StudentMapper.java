package com.example.myweb.Mapper;

import com.example.myweb.Entity.Student;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface StudentMapper {

    @Mapping(target = "roomId", source = "room.roomId")
    @Mapping(target = "roomName", source = "room.roomName")
    @Mapping(target = "parentId", source = "parent.parentId")
    @Mapping(target = "parentName", source = "parent.fullName")
    StudentSummaryDTO toSummaryDTO(Student student);

    @Mapping(target = "roomId", source = "room.roomId")
    @Mapping(target = "roomName", source = "room.roomName")
    @Mapping(target = "roomStatus", source = "room.status")
    StudentDetailDTO toDetailDTO(Student student);

    @Mapping(target = "room", ignore = true)
    @Mapping(target = "contracts", ignore = true)
    @Mapping(target = "account", ignore = true)
    Student toEntity(StudentCreateDTO dto);

    @Mapping(target = "studentId", ignore = true)
    @Mapping(target = "room", ignore = true)
    @Mapping(target = "contracts", ignore = true)
    @Mapping(target = "account", ignore = true)
    void updateEntityFromDTO(StudentCreateDTO dto, @MappingTarget Student student);
}
