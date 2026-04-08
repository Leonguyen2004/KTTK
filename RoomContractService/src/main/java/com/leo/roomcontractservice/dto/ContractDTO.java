package com.leo.roomcontractservice.dto;

import com.leo.roomcontractservice.model.ContractStatus;
import lombok.*;

import java.util.Date;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ContractDTO {
    private String id;
    private Date startDate;
    private Date endDate;
    private double priceSnapshot;
    private double deposit;
    private ContractStatus status;
    private String roomId;
    private String roomName;
    private String tenantName;
}
