package com.leo.invoiceservice.repository;

import com.leo.invoiceservice.model.Invoice;
import com.leo.invoiceservice.model.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, String> {

    Optional<Invoice> findByContractIdAndMonthAndYear(String contractId, int month, int year);

    List<Invoice> findByStatus(InvoiceStatus status);

    List<Invoice> findByStatusAndYearAndMonthIn(InvoiceStatus status, int year, List<Integer> month);

    List<Invoice> findByStatusAndYear(InvoiceStatus status, int year);
}
