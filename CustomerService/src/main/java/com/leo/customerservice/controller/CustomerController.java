package com.leo.customerservice.controller;

import com.leo.customerservice.dto.CustomerDTO;
import com.leo.customerservice.dto.UpdateCustomerRequest;
import com.leo.customerservice.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    /**
     * GET /customers?keyword=&status=
     * Tìm kiếm khách hàng theo keyword (name/email/phone/cccd) và/hoặc status.
     * Cả hai param đều optional.
     */
    @GetMapping
    public ResponseEntity<List<CustomerDTO>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(customerService.search(keyword, status));
    }

    /**
     * GET /customers/{id}
     * Lấy thông tin chi tiết một khách hàng.
     */
    @GetMapping("/{id}")
    public ResponseEntity<CustomerDTO> getById(@PathVariable String id) {
        return ResponseEntity.ok(customerService.getById(id));
    }

    /**
     * PATCH /customers/{id}
     * Cập nhật thông tin khách hàng (partial — chỉ field có giá trị mới được ghi).
     */
    @PatchMapping("/{id}")
    public ResponseEntity<CustomerDTO> update(
            @PathVariable String id,
            @RequestBody UpdateCustomerRequest request) {
        return ResponseEntity.ok(customerService.update(id, request));
    }

    /**
     * POST /customers/{id}/avatar
     * Upload ảnh đại diện của khách hàng (multipart/form-data, field: file).
     */
    @PostMapping("/{id}/avatar")
    public ResponseEntity<CustomerDTO> uploadAvatar(
            @PathVariable String id,
            @RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(customerService.uploadAvatar(id, file));
    }
}
