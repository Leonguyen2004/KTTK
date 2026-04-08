package com.leo.customerservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * DTO dùng để trả về thông tin khách hàng (response).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerDTO {
    private String id;
    private String name;
    private LocalDate dateOfBirth;
    private String gender;
    private String cccd;
    private String phoneNumber;
    private String email;
    private String address;
    private String bankAccount;
    private String bankName;
    private String avatarUrl;
    private String status;
}
