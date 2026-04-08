package com.leo.invoiceservice.model;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Embeddable
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContractServiceItem {
    private String csId;
    private String csName;
    private double csPrice;
    private String csUnit;
}
