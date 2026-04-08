package com.leo.roomcontractservice.dto;

import com.leo.roomcontractservice.model.ServiceItemType;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ServiceTypeDTO {
    private String id;
    private String name;
    private double basePrice;
    private String unit;
    private ServiceItemType type;
}
