package com.example.myweb.Mapper;

import com.example.myweb.Entity.HoaDon;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = {RoomMapper.class})
public interface HoaDonMapper {

    @Mapping(target = "roomId", source = "room.roomId")
    @Mapping(target = "roomName", source = "room.roomName")
    @Mapping(target = "totalAmount", expression = "java(hoaDon.getReceipts().stream().mapToDouble(p -> p.getAmountDue() != null ? p.getAmountDue() : 0.0).sum())")
    @Mapping(target = "receiptCount", expression = "java(hoaDon.getReceipts().size())")
    HoaDonSummaryDTO toSummaryDTO(HoaDon hoaDon);

    @Mapping(target = "room", source = "room")
    @Mapping(target = "receipts", ignore = true)
    HoaDonDetailDTO toDetailDTO(HoaDon hoaDon);

    @Mapping(target = "room", ignore = true)
    @Mapping(target = "receipts", ignore = true)
    @Mapping(target = "invoiceId", ignore = true)
    HoaDon toEntity(HoaDonCreateDTO dto);

    @Mapping(target = "invoiceId", ignore = true)
    @Mapping(target = "room", ignore = true)
    @Mapping(target = "receipts", ignore = true)
    void updateEntity(HoaDonCreateDTO dto, @MappingTarget HoaDon hoaDon);
}
