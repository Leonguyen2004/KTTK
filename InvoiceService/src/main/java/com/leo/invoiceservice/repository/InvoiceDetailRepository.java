package com.leo.invoiceservice.repository;

import com.leo.invoiceservice.model.InvoiceDetail;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface InvoiceDetailRepository extends JpaRepository<InvoiceDetail, String> {
    List<InvoiceDetail> findByInvoiceId(String invoiceId);

    @Query("""
            select d.invoiceId, sum(d.amount)
            from InvoiceDetail d
            where d.invoiceId in :invoiceIds
            group by d.invoiceId
            """)
    List<Object[]> sumAmountByInvoiceIds(Collection<String> invoiceIds);
}
