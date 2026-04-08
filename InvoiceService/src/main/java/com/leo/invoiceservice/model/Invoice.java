package com.leo.invoiceservice.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;
import java.util.List;

@Entity
@Table(name = "invoice")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Invoice {

    @Id
    private String id;

    @Temporal(TemporalType.DATE)
    private Date createdDate;

    private int month;
    private int year;

    @Enumerated(EnumType.STRING)
    private InvoiceStatus status;

    private String note;

    private String contractId;

}
