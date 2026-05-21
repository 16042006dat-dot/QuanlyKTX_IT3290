package com.example.myweb.Mapper;

import com.example.myweb.Entity.HoaDon;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;
import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = {RoomMapper.class})  // ⭐ BỎ PhieuThuMapper
public interface HoaDonMapper {

    @Mapping(target = "maPhong", source = "room.maPhong")
    @Mapping(target = "tenPhong", source = "room.tenPhong")
    @Mapping(target = "tongTien", expression = "java(hoaDon.getPhieuThus().stream().mapToDouble(p -> p.getSoTienPhaiDong()).sum())")
    @Mapping(target = "soLuongPhieuThu", expression = "java(hoaDon.getPhieuThus().size())")
    HoaDonSummaryDTO toSummaryDTO(HoaDon hoaDon);

    // ⭐ KHÔNG MAP phieuThus ở đây, để tránh vòng lặp
    @Mapping(target = "room", source = "room")
    @Mapping(target = "phieuThus", ignore = true)  // Bỏ qua, sẽ set riêng trong Service
    HoaDonDetailDTO toDetailDTO(HoaDon hoaDon);

    @Mapping(target = "room", ignore = true)
    @Mapping(target = "phieuThus", ignore = true)
    @Mapping(target = "maHoaDon", ignore = true)
    HoaDon toEntity(HoaDonCreateDTO dto);

    @Mapping(target = "maHoaDon", ignore = true)
    @Mapping(target = "room", ignore = true)
    @Mapping(target = "phieuThus", ignore = true)
    void updateEntity(HoaDonCreateDTO dto, @MappingTarget HoaDon hoaDon);
}