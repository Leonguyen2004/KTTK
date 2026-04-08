package com.leo.roomcontractservice.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.Date;

@Entity
@Table(name = "contract_service_item")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ContractServiceItem {

    @Id
    private String id;

    private double unitPrice;

    // nullable if type is FIXED
    private Integer quantity;

    @Temporal(TemporalType.DATE)
    private Date effectiveFrom;

    @Column(name = "contract_id")
    private String contractId;

    @Column(name = "service_type_id")
    private String serviceTypeId;
}
