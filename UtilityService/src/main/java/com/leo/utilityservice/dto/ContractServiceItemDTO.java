package com.leo.utilityservice.dto;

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
    private String contractId;
    private String serviceTypeId;
    private String serviceTypeName;
}
