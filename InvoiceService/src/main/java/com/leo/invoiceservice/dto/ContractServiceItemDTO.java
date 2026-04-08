package com.leo.invoiceservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContractServiceItemDTO {
    private String id;
    private String name;
    private double unitPrice;
    private String unit;
    private String serviceTypeId;
}
