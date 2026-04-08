package com.leo.invoiceservice.dto;

import com.leo.invoiceservice.model.InvoiceStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomInvoiceStatusDTO {
    private String id; // null nếu chưa có invoice
    private String contractId;
    private String roomName;
    private int month;
    private int year;
    private InvoiceStatus status; // null nếu chưa có invoice
}
