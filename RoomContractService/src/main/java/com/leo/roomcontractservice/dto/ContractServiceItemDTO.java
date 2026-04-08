package com.leo.roomcontractservice.dto;

import lombok.*;

import java.util.Date;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ContractServiceItemDTO {
    private String id;
    private double unitPrice;
    private Integer quantity;
    private Date effectiveFrom;
    private String contractId;
    private String serviceTypeId;
}
