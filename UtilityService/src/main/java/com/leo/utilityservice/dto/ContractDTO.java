package com.leo.utilityservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContractDTO {
    private String id;
    private String roomId;
    private String roomName;
    private String tenantName;
    private String status;
}
