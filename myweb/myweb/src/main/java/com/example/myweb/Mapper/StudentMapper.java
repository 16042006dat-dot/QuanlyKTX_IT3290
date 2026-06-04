package com.example.myweb.Mapper;

import com.example.myweb.Entity.Student;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface StudentMapper {

    @Mapping(target = "maPhong", source = "room.maPhong")
    @Mapping(target = "tenPhong", source = "room.tenPhong")
    @Mapping(target = "maPhuHuynh", source = "phuHuynh.maPh")
    @Mapping(target = "tenPhuHuynh", source = "phuHuynh.fullName")
    StudentSummaryDTO toSummaryDTO(Student student);

    @Mapping(target = "maPhong", source = "room.maPhong")
    @Mapping(target = "tenPhong", source = "room.tenPhong")
    @Mapping(target = "tinhTrangPhong", source = "room.tinhTrang")
    StudentDetailDTO toDetailDTO(Student student);

    @Mapping(target = "room", ignore = true)
    @Mapping(target = "hopDongs", ignore = true)
    @Mapping(target = "account", ignore = true)
    Student toEntity(StudentCreateDTO dto);

    @Mapping(target = "mssv", ignore = true)
    @Mapping(target = "room", ignore = true)
    @Mapping(target = "hopDongs", ignore = true)
    @Mapping(target = "account", ignore = true)
    void updateEntityFromDTO(StudentCreateDTO dto, @MappingTarget Student student);
}