package com.leo.invoiceservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReadingDTO {
    private String id;
    private String contractId;
    /** ID loại dịch vụ (service_type) — UtilityService JSON: serviceTypeId. */
    private String serviceTypeId;
    private int month;
    private int year;
    private double oldIndex;
    private double newIndex;
    private String imageProofUrl;
}
