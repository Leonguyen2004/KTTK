package com.leo.roomcontractservice.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "service_type")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ServiceType {

    @Id
    private String id;

    private String name;
    private double basePrice;
    private String unit;

    @Enumerated(EnumType.STRING)
    private ServiceItemType type;  // FIXED or METERED
}
