package com.example.myweb.Repository;

import com.example.myweb.Entity.Room;
import com.example.myweb.DTO.RoomFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class RoomSpecification {

    public static Specification<Room> filter(RoomFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            if (filterDTO.getSearchRoomName() != null && !filterDTO.getSearchRoomName().trim().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("roomName")), "%" + filterDTO.getSearchRoomName().toLowerCase() + "%"));
            }

            if (filterDTO.getSearchRoomId() != null) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("roomId"), filterDTO.getSearchRoomId()));
            }

            if (filterDTO.getMinPrice() != null) {
                predicate = cb.and(predicate,
                    cb.greaterThanOrEqualTo(root.get("price"), filterDTO.getMinPrice()));
            }

            if (filterDTO.getMaxPrice() != null) {
                predicate = cb.and(predicate,
                    cb.lessThanOrEqualTo(root.get("price"), filterDTO.getMaxPrice()));
            }

            if (filterDTO.getStatus() != null && !filterDTO.getStatus().trim().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("status"), filterDTO.getStatus()));
            }

            return predicate;
        };
    }
}
