package com.leo.invoiceservice.service;

import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.leo.invoiceservice.client.ContractClient;
import com.leo.invoiceservice.client.CustomerClient;
import com.leo.invoiceservice.client.UtilityClient;
import com.leo.invoiceservice.dto.*;
import com.leo.invoiceservice.model.Invoice;
import com.leo.invoiceservice.model.InvoiceDetail;
import com.leo.invoiceservice.model.InvoiceStatus;
import com.leo.invoiceservice.repository.InvoiceDetailRepository;
import com.leo.invoiceservice.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InvoiceSvc implements InvoiceService {

    private static final Logger log = LoggerFactory.getLogger(InvoiceSvc.class);

    private final InvoiceRepository invoiceRepo;
    private final InvoiceDetailRepository invoiceDetailRepo;
    private final ContractClient contractClient;
    private final UtilityClient utilityClient;
    private final CustomerClient customerClient;

    // ──────────────────────────────────────────────────
    // PUBLIC METHODS
    // ──────────────────────────────────────────────────

    @Override
    public List<RoomInvoiceStatusDTO> getRoomStatuses(int month, int year) {
        log.info("InvoiceSvc.getRoomStatuses month={} year={} -> CALL ContractService /contracts/active", month, year);
        List<ContractDTO> activeContracts = contractClient.getAllActive();
        log.info("InvoiceSvc.getRoomStatuses -> activeContracts={}", activeContracts == null ? 0 : activeContracts.size());
        List<RoomInvoiceStatusDTO> result = new ArrayList<>();

        for (ContractDTO contract : activeContracts) {
            log.info("InvoiceSvc.getRoomStatuses -> READ DB invoice by contractId={} month={} year={}", contract.getId(), month, year);
            Optional<Invoice> invoiceOpt = invoiceRepo.findByContractIdAndMonthAndYear(
                    contract.getId(), month, year);

            RoomInvoiceStatusDTO dto = RoomInvoiceStatusDTO.builder()
                    .id(invoiceOpt.map(Invoice::getId).orElse(null))
                    .contractId(contract.getId())
                    .roomName(contract.getRoomName())
                    .month(month)
                    .year(year)
                    .status(invoiceOpt.map(Invoice::getStatus).orElse(null))
                    .build();

            result.add(dto);
        }

        return result;
    }

    @Override
    public InvoiceDTO preview(String contractId, int month, int year) {
        log.info("InvoiceSvc.preview contractId={} month={} year={} -> CALL ContractService /contracts/{}", contractId, month, year, contractId);
        ContractDTO contract = contractClient.getById(contractId);
        log.info("InvoiceSvc.preview -> buildDetails contractId={} (calls UtilityService/readings + ContractService/contracts/{}/items)", contractId, contractId);
        List<InvoiceDetail> details = buildDetails(contract, month, year);

        Invoice invoice = Invoice.builder()
                .id("PREVIEW")
                .createdDate(new Date())
                .month(month)
                .year(year)
                .status(InvoiceStatus.UNPAID)
                .contractId(contractId)
                .build();

        return toDTO(invoice, details);
    }

    @Override
    public InvoiceDTO create(InvoiceDTO req) {
        log.info("InvoiceSvc.create contractId={} month={} year={} notePresent={}", req.getContractId(), req.getMonth(), req.getYear(), req.getNote() != null);
        log.info("InvoiceSvc.create -> CALL ContractService /contracts/{}", req.getContractId());
        ContractDTO contract = contractClient.getById(req.getContractId());
        log.info("InvoiceSvc.create -> buildDetails contractId={}", req.getContractId());
        List<InvoiceDetail> details = buildDetails(contract, req.getMonth(), req.getYear());

        Invoice invoice = Invoice.builder()
                .id(UUID.randomUUID().toString())
                .createdDate(new Date())
                .month(req.getMonth())
                .year(req.getYear())
                .status(InvoiceStatus.UNPAID)
                .note(req.getNote())
                .contractId(req.getContractId())
                .build();

        log.info("InvoiceSvc.create -> WRITE DB invoice id={}", invoice.getId());
        Invoice saved = invoiceRepo.save(invoice);

        // Link details back to invoice
        for (InvoiceDetail detail : details) {
            detail.setInvoiceId(saved.getId());
        }
        log.info("InvoiceSvc.create -> WRITE DB invoice_detail count={} invoiceId={}", details.size(), saved.getId());
        invoiceDetailRepo.saveAll(details);

        return toDTO(saved, details);
    }

    @Override
    public InvoiceDTO updateStatus(String id, InvoiceStatus status) {
        Invoice invoice = invoiceRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found: " + id));
        invoice.setStatus(status);
        Invoice saved = invoiceRepo.save(invoice);
        log.info("InvoiceSvc.updateStatus -> READ DB invoice_detail invoiceId={}", saved.getId());
        List<InvoiceDetail> details = invoiceDetailRepo.findByInvoiceId(saved.getId());
        return toDTO(saved, details);
    }

    @Override
    public byte[] exportPdf(String id) {
        log.info("InvoiceSvc.exportPdf id={} -> READ DB invoice", id);
        Invoice invoice = invoiceRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found: " + id));

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdfDoc = new PdfDocument(writer);
            Document document = new Document(pdfDoc);

            document.add(new Paragraph("HÓA ĐƠN THÁNG " + invoice.getMonth() + "/" + invoice.getYear())
                    .setBold().setFontSize(18));
            document.add(new Paragraph("Mã hợp đồng: " + invoice.getContractId()));
            document.add(new Paragraph("Ngày tạo: " + invoice.getCreatedDate()));
            document.add(new Paragraph("Trạng thái: " + invoice.getStatus()));
            if (invoice.getNote() != null) {
                document.add(new Paragraph("Ghi chú: " + invoice.getNote()));
            }

            document.add(new Paragraph("\nChi tiết:").setBold());

            Table table = new Table(new float[]{3, 2, 2, 2});
            table.addHeaderCell("Dịch vụ");
            table.addHeaderCell("Số lượng");
            table.addHeaderCell("Đơn giá");
            table.addHeaderCell("Thành tiền");

            double total = 0;
            log.info("InvoiceSvc.exportPdf -> READ DB invoice_detail invoiceId={}", invoice.getId());
            List<InvoiceDetail> details = invoiceDetailRepo.findByInvoiceId(invoice.getId());
            
            log.info("InvoiceSvc.exportPdf -> CALL ContractService /contracts/{}/items", invoice.getContractId());
            List<ContractServiceItemDTO> items = contractClient.getContractItems(invoice.getContractId());
            Map<String, ContractServiceItemDTO> itemMap = items.stream()
                    .collect(Collectors.toMap(ContractServiceItemDTO::getId, i -> i, (a, b) -> a));

            log.info("InvoiceSvc.exportPdf -> CALL ContractService /service-types");
            List<ServiceTypeDTO> stList = contractClient.getAllServiceTypes();
            Map<String, ServiceTypeDTO> stMap = stList.stream()
                    .collect(Collectors.toMap(ServiceTypeDTO::getId, s -> s, (a, b) -> a));

            for (InvoiceDetail detail : details) {
                if ("ROOM_RENT".equals(detail.getContractServiceItemId())) {
                    table.addCell("Tiền phòng");
                } else {
                    ContractServiceItemDTO cs = itemMap.get(detail.getContractServiceItemId());
                    String name = cs != null ? cs.getServiceTypeId() : "";
                    if (cs != null && cs.getServiceTypeId() != null && stMap.get(cs.getServiceTypeId()) != null) {
                        name = stMap.get(cs.getServiceTypeId()).getName();
                    }
                    table.addCell(name);
                }
                table.addCell(String.valueOf(detail.getQuantity()));
                table.addCell(String.valueOf(detail.getUnitPrice()));
                table.addCell(String.valueOf(detail.getAmount()));
                total += detail.getAmount();
            }

            document.add(table);
            document.add(new Paragraph("\nTổng cộng: " + total).setBold());

            document.close();
            log.info("InvoiceSvc.exportPdf -> OK bytes={}", baos.size());
            return baos.toByteArray();

        } catch (Exception e) {
            log.info("InvoiceSvc.exportPdf -> FAIL ex={} msg={}", e.getClass().getSimpleName(), e.getMessage());
            throw new RuntimeException("Lỗi khi xuất PDF: " + e.getMessage(), e);
        }
    }

    @Override
    public InvoiceDTO getById(String id) {
        log.info("InvoiceSvc.getById id={} -> READ DB invoice + invoice_detail", id);
        Invoice invoice = invoiceRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found: " + id));
        List<InvoiceDetail> details = invoiceDetailRepo.findByInvoiceId(id);
        return toDTO(invoice, details);
    }

    @Override
    public List<CustomerRevenueDTO> getCustomerRevenue(String period, Integer month, Integer quarter, int year, InvoiceStatus status) {
        log.info("InvoiceSvc.getCustomerRevenue period={} month={} quarter={} year={} status={} -> START", period, month, quarter, year, status);
        String p = period == null ? "" : period.trim().toUpperCase(Locale.ROOT);
        if (!List.of("MONTH", "QUARTER", "YEAR").contains(p)) {
            throw new IllegalArgumentException("period phải là MONTH|QUARTER|YEAR");
        }
        if (year < 2000 || year > 2100) {
            throw new IllegalArgumentException("year không hợp lệ");
        }

        List<Invoice> invoices;
        if ("YEAR".equals(p)) {
            log.info("InvoiceSvc.getCustomerRevenue -> READ DB invoices by status+year");
            invoices = invoiceRepo.findByStatusAndYear(status, year);
        } else if ("MONTH".equals(p)) {
            if (month == null || month < 1 || month > 12) {
                throw new IllegalArgumentException("MONTH yêu cầu month (1..12)");
            }
            log.info("InvoiceSvc.getCustomerRevenue -> READ DB invoices by status+year+month={}", month);
            invoices = invoiceRepo.findByStatusAndYearAndMonthIn(status, year, List.of(month));
        } else { // QUARTER
            if (quarter == null || quarter < 1 || quarter > 4) {
                throw new IllegalArgumentException("QUARTER yêu cầu quarter (1..4)");
            }
            int startMonth = (quarter - 1) * 3 + 1;
            List<Integer> months = List.of(startMonth, startMonth + 1, startMonth + 2);
            log.info("InvoiceSvc.getCustomerRevenue -> READ DB invoices by status+year+months={}", months);
            invoices = invoiceRepo.findByStatusAndYearAndMonthIn(status, year, months);
        }

        if (invoices == null || invoices.isEmpty()) {
            log.info("InvoiceSvc.getCustomerRevenue -> NO DATA");
            return List.of();
        }
        log.info("InvoiceSvc.getCustomerRevenue -> invoices={}", invoices.size());

        // Sum invoice totals (invoice_detail.amount)
        List<String> invoiceIds = invoices.stream().map(Invoice::getId).toList();
        Map<String, Double> totalsByInvoiceId = new HashMap<>();
        log.info("InvoiceSvc.getCustomerRevenue -> READ DB sum invoice_detail by invoiceIds count={}", invoiceIds.size());
        for (Object[] row : invoiceDetailRepo.sumAmountByInvoiceIds(invoiceIds)) {
            String invId = (String) row[0];
            Double sum = row[1] == null ? 0.0 : ((Number) row[1]).doubleValue();
            totalsByInvoiceId.put(invId, sum);
        }

        // Cache contractId -> ContractDTO to avoid repetitive calls
        Map<String, ContractDTO> contractCache = new HashMap<>();

        // Group by customerId (currently ContractDTO.tenantName = userId)
        Map<String, CustomerRevenueDTO> byCustomerId = new HashMap<>();
        for (Invoice inv : invoices) {
            log.info("InvoiceSvc.getCustomerRevenue -> CALL ContractService /contracts/{} (cache miss only)", inv.getContractId());
            ContractDTO contract = contractCache.computeIfAbsent(inv.getContractId(), cid -> contractClient.getById(cid));
            String customerId = contract != null ? contract.getTenantName() : null;
            if (customerId == null || customerId.isBlank()) {
                customerId = "UNKNOWN";
            }

            double total = totalsByInvoiceId.getOrDefault(inv.getId(), 0.0);
            CustomerRevenueDTO agg = byCustomerId.computeIfAbsent(customerId, id -> CustomerRevenueDTO.builder()
                    .customerId(id)
                    .customerName(id)
                    .revenue(0.0)
                    .invoiceCount(0)
                    .build());

            agg.setRevenue(agg.getRevenue() + total);
            agg.setInvoiceCount(agg.getInvoiceCount() + 1);
        }

        // Resolve customerName via CustomerService (best-effort)
        for (CustomerRevenueDTO dto : byCustomerId.values()) {
            if (dto.getCustomerId() == null || "UNKNOWN".equals(dto.getCustomerId())) continue;
            try {
                log.info("InvoiceSvc.getCustomerRevenue -> CALL CustomerService /customers/{}", dto.getCustomerId());
                CustomerDTO c = customerClient.getById(dto.getCustomerId());
                if (c != null && c.getName() != null && !c.getName().isBlank()) {
                    dto.setCustomerName(c.getName());
                }
            } catch (Exception ignored) {
                // fallback keep customerId as name
            }
        }

        List<CustomerRevenueDTO> out = byCustomerId.values().stream()
                .sorted(Comparator.comparing(CustomerRevenueDTO::getRevenue).reversed())
                .toList();
        log.info("InvoiceSvc.getCustomerRevenue -> DONE customers={}", out.size());
        return out;
    }

    // ──────────────────────────────────────────────────
    // PRIVATE HELPERS
    // ──────────────────────────────────────────────────

    private List<InvoiceDetail> buildDetails(ContractDTO contract, int month, int year) {
        log.info("InvoiceSvc.buildDetails contractId={} month={} year={} -> CALL ContractService /contracts/{}/items", contract.getId(), month, year, contract.getId());
        List<ContractServiceItemDTO> items = contractClient.getContractItems(contract.getId());
        log.info("InvoiceSvc.buildDetails -> CALL UtilityService /readings?contractId={}&month={}&year={}", contract.getId(), month, year);
        List<ReadingDTO> readings = utilityClient.getReadings(contract.getId(), month, year);


        // Index readings by service_type id (matches utility_reading.service_type_id)
        Map<String, ReadingDTO> readingMap = readings.stream()
                .collect(Collectors.toMap(ReadingDTO::getServiceTypeId, r -> r, (a, b) -> a));

        List<InvoiceDetail> details = new ArrayList<>();
        
        // Add Room Rent
        InvoiceDetail roomRentDetail = InvoiceDetail.builder()
                .id(UUID.randomUUID().toString())
                .quantity(1.0)
                .unitPrice(contract.getPriceSnapshot())
                .amount(contract.getPriceSnapshot())
                .contractServiceItemId("ROOM_RENT")
                .build();
        details.add(roomRentDetail);

        for (ContractServiceItemDTO csDto : items) {
            ReadingDTO reading = readingMap.get(csDto.getServiceTypeId());
            double quantity = calcQuantity(reading);
            BigDecimal amount = calcAmount(csDto, reading);

            InvoiceDetail detail = InvoiceDetail.builder()
                    .id(UUID.randomUUID().toString())
                    .quantity(quantity)
                    .unitPrice(csDto.getUnitPrice())
                    .amount(amount.doubleValue())
                    .contractServiceItemId(csDto.getId())
                    .build();

            details.add(detail);
        }

        return details;
    }

    /**
     * Tính lượng tiêu thụ = chỉ số mới - chỉ số cũ.
     * Với dịch vụ cố định (không ghi chỉ số), mặc định quantity = 1.
     */
    private double calcQuantity(ReadingDTO reading) {
        if (reading == null) return 1.0;
        return reading.getNewIndex() - reading.getOldIndex();
    }

    private BigDecimal calcAmount(ContractServiceItemDTO cs, ReadingDTO reading) {
        double price = cs.getUnitPrice();
        double qty = calcQuantity(reading);
        return BigDecimal.valueOf(price).multiply(BigDecimal.valueOf(qty));
    }

    // ──────────────────────────────────────────────────
    // MAPPER
    // ──────────────────────────────────────────────────

    private InvoiceDTO toDTO(Invoice invoice, List<InvoiceDetail> details) {
        List<ContractServiceItemDTO> items = contractClient.getContractItems(invoice.getContractId());
        Map<String, ContractServiceItemDTO> itemMap = items.stream()
                .collect(Collectors.toMap(ContractServiceItemDTO::getId, i -> i, (a, b) -> a));

        List<ServiceTypeDTO> stList = contractClient.getAllServiceTypes();
        Map<String, ServiceTypeDTO> stMap = stList.stream()
                .collect(Collectors.toMap(ServiceTypeDTO::getId, s -> s, (a, b) -> a));

        List<InvoiceDetailDTO> detailDTOs = details == null
                ? List.of()
                : details.stream()
                .map(d -> toDetailDTO(d, itemMap, stMap))
                .collect(Collectors.toList());

        return InvoiceDTO.builder()
                .id(invoice.getId())
                .createdDate(invoice.getCreatedDate())
                .month(invoice.getMonth())
                .year(invoice.getYear())
                .status(invoice.getStatus())
                .note(invoice.getNote())
                .contractId(invoice.getContractId())
                .listInvoiceDetail(detailDTOs)
                .build();
    }

    private InvoiceDetailDTO toDetailDTO(InvoiceDetail d, Map<String, ContractServiceItemDTO> itemMap, Map<String, ServiceTypeDTO> stMap) {
        ContractServiceItemDTO csDto = null;
        if ("ROOM_RENT".equals(d.getContractServiceItemId())) {
            csDto = ContractServiceItemDTO.builder()
                    .id("ROOM_RENT")
                    .name("Tiền phòng")
                    .unitPrice(d.getUnitPrice())
                    .unit("Tháng")
                    .build();
        } else if (d.getContractServiceItemId() != null) {
            ContractServiceItemDTO existing = itemMap.get(d.getContractServiceItemId());
            if (existing != null) {
                csDto = ContractServiceItemDTO.builder()
                        .id(existing.getId())
                        .unitPrice(existing.getUnitPrice())
                        .unit(existing.getUnit())
                        .serviceTypeId(existing.getServiceTypeId())
                        .build();
                if (csDto.getServiceTypeId() != null && stMap.get(csDto.getServiceTypeId()) != null) {
                    csDto.setName(stMap.get(csDto.getServiceTypeId()).getName());
                    if (csDto.getUnit() == null) {
                        csDto.setUnit(stMap.get(csDto.getServiceTypeId()).getUnit());
                    }
                }
            }
        }

        return InvoiceDetailDTO.builder()
                .id(d.getId())
                .quantity(d.getQuantity())
                .unitPrice(d.getUnitPrice())
                .amount(d.getAmount())
                .cs(csDto)
                .build();
    }
}
