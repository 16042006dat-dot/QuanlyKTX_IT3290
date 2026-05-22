package com.example.myweb.Mapper;

import com.example.myweb.Entity.PhuHuynh;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = {StudentMapper.class})
public interface PhuHuynhMapper {

    // Summary chỉ có mã và tên
    PhuHuynhSummaryDTO toSummaryDTO(PhuHuynh ph);

    @Mapping(target = "students", source = "students")
    PhuHuynhDetailDTO toDetailDTO(PhuHuynh ph);

    @Mapping(target = "students", ignore = true)
    PhuHuynh toEntity(PhuHuynhCreateDTO dto);

    @Mapping(target = "maPh", ignore = true)
    @Mapping(target = "students", ignore = true)
    void updateEntity(PhuHuynhCreateDTO dto, @MappingTarget PhuHuynh ph);
}