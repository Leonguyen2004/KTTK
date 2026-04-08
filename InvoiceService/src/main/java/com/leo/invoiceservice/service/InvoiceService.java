package com.leo.invoiceservice.service;

import com.leo.invoiceservice.dto.InvoiceDTO;
import com.leo.invoiceservice.dto.CustomerRevenueDTO;
import com.leo.invoiceservice.dto.RoomInvoiceStatusDTO;
import com.leo.invoiceservice.model.InvoiceStatus;

import java.util.List;

public interface InvoiceService {

    List<RoomInvoiceStatusDTO> getRoomStatuses(int month, int year);

    InvoiceDTO preview(String contractId, int month, int year);

    InvoiceDTO create(InvoiceDTO req);

    InvoiceDTO updateStatus(String id, InvoiceStatus status);

    byte[] exportPdf(String id);

    InvoiceDTO getById(String id);

    List<CustomerRevenueDTO> getCustomerRevenue(String period, Integer month, Integer quarter, int year, InvoiceStatus status);
}
