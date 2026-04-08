package com.leo.roomcontractservice.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "boarding_house")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BoardingHouse2 {

    @Id
    private String id;

    private String name;
    private String address;
}
