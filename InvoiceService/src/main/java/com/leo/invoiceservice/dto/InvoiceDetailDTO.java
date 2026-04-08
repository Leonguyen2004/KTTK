package com.leo.invoiceservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceDetailDTO {
    private String id;
    private double quantity;
    private double unitPrice;
    private double amount;
    private ContractServiceItemDTO cs;
}
