package com.leo.utilityservice.dto;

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
    private String serviceTypeId;
    private int month;
    private int year;
    private double oldIndex;
    private double newIndex;
    private String imageProofUrl;
}
