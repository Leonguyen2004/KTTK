package com.leo.roomcontractservice.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "room")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Room2 {

    @Id
    private String id;

    private String name;
    private double basePrice;
    private int maxTenants;

    @Enumerated(EnumType.STRING)
    private RoomStatus status;

    @Column(name = "boarding_house_id")
    private String boardingHouseId;
}
