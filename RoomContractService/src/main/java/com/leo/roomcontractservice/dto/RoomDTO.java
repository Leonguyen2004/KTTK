package com.leo.roomcontractservice.dto;

import com.leo.roomcontractservice.model.RoomStatus;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class RoomDTO {
    private String id;
    private String name;
    private double basePrice;
    private int maxTenants;
    private RoomStatus status;
    private String boardingHouseId;
}
