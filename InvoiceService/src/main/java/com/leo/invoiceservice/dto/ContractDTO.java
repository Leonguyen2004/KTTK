package com.leo.invoiceservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContractDTO {
    private String id;
    private String roomId;
    private String roomName;
    private String tenantName;
    private Date startDate;
    private Date endDate;
    private double priceSnapshot;
}
