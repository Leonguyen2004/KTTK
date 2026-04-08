package com.leo.invoiceservice.controller;

import com.leo.invoiceservice.dto.InvoiceDTO;
import com.leo.invoiceservice.dto.CustomerRevenueDTO;
import com.leo.invoiceservice.dto.RoomInvoiceStatusDTO;
import com.leo.invoiceservice.model.InvoiceStatus;
import com.leo.invoiceservice.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    /**
     * GET /invoices/room-statuses?month=&year=
     * Trả về trạng thái hóa đơn của tất cả phòng trong tháng/năm
     */
    @GetMapping("/room-statuses")
    public ResponseEntity<List<RoomInvoiceStatusDTO>> getRoomStatuses(
            @RequestParam int month,
            @RequestParam int year) {
        return ResponseEntity.ok(invoiceService.getRoomStatuses(month, year));
    }

    /**
     * GET /invoices/{id}
     * Lấy chi tiết hóa đơn theo id
     */
    @GetMapping("/{id}")
    public ResponseEntity<InvoiceDTO> getById(@PathVariable String id) {
        return ResponseEntity.ok(invoiceService.getById(id));
    }

    /**
     * GET /invoices/preview?contractId=&month=&year=
     * Xem trước hóa đơn (không lưu DB)
     */
    @GetMapping("/preview")
    public ResponseEntity<InvoiceDTO> preview(
            @RequestParam String contractId,
            @RequestParam int month,
            @RequestParam int year) {
        return ResponseEntity.ok(invoiceService.preview(contractId, month, year));
    }

    /**
     * POST /invoices
     * Tạo hóa đơn mới và lưu vào DB
     */
    @PostMapping
    public ResponseEntity<InvoiceDTO> create(@RequestBody InvoiceDTO req) {
        return ResponseEntity.ok(invoiceService.create(req));
    }

    /**
     * PUT /invoices/{id}/status?status=PAID|UNPAID
     * Cập nhật trạng thái hóa đơn
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<InvoiceDTO> updateStatus(
            @PathVariable String id,
            @RequestParam InvoiceStatus status) {
        return ResponseEntity.ok(invoiceService.updateStatus(id, status));
    }

    /**
     * GET /invoices/{id}/pdf
     * Xuất hóa đơn ra file PDF
     */
    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> exportPdf(@PathVariable String id) {
        byte[] pdfBytes = invoiceService.exportPdf(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=invoice-" + id + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    /**
     * GET /invoices/customer-revenue?period=MONTH|QUARTER|YEAR&month=&quarter=&year=&status=PAID|UNPAID
     * Thống kê doanh thu theo khách hàng trong khoảng thời gian.
     * - MONTH: bắt buộc month + year
     * - QUARTER: bắt buộc quarter (1..4) + year
     * - YEAR: chỉ cần year
     * Mặc định status=PAID.
     */
    @GetMapping("/customer-revenue")
    public ResponseEntity<List<CustomerRevenueDTO>> getCustomerRevenue(
            @RequestParam String period,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer quarter,
            @RequestParam int year,
            @RequestParam(required = false, defaultValue = "PAID") InvoiceStatus status
    ) {
        return ResponseEntity.ok(invoiceService.getCustomerRevenue(period, month, quarter, year, status));
    }
}
