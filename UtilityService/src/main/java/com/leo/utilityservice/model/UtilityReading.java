package com.leo.utilityservice.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "utility_reading")
public class UtilityReading {

    @Id
    private String id;

    private double oldIndex;
    private double newIndex;
    private String imageProofUrl;
    private int month;
    private int year;

    @Column(name = "contract_id")
    private String contractId;

    @Column(name = "service_type_id")
    private String serviceTypeId;
}
