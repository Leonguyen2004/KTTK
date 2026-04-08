package com.leo.invoiceservice.dto;

import com.leo.invoiceservice.model.InvoiceStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceDTO {
    private String id;
    private Date createdDate;
    private int month;
    private int year;
    private InvoiceStatus status;
    private String note;
    private String contractId;
    private List<InvoiceDetailDTO> listInvoiceDetail;
}
