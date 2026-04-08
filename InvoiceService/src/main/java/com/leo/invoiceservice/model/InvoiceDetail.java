package com.leo.invoiceservice.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "invoice_detail")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceDetail {

    @Id
    private String id;

    private double quantity;
    private double unitPrice;
    private double amount;

    @Column(name = "contract_service_item_id")
    private String contractServiceItemId;

    @Column(name = "invoice_id")
    private String invoiceId;
}
