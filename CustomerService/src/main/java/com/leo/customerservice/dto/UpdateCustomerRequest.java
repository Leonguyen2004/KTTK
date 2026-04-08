package com.leo.customerservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * DTO dùng để nhận request update thông tin khách hàng.
 * Các trường đều optional — chỉ trường nào != null mới được cập nhật.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateCustomerRequest {
    private String name;
    private LocalDate dateOfBirth;
    private String gender;
    private String cccd;
    private String phoneNumber;
    private String email;
    private String address;
    private String bankAccount;
    private String bankName;
    private String status;
    // avatarUrl được cập nhật qua endpoint upload ảnh riêng
}
