package com.leo.customerservice.service;

import com.leo.customerservice.dto.CustomerDTO;
import com.leo.customerservice.dto.UpdateCustomerRequest;
import com.leo.customerservice.model.Customer;
import com.leo.customerservice.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CustomerService {

    private final CustomerRepository customerRepository;

    // Thư mục lưu ảnh upload (relative to working directory)
    private static final String UPLOAD_DIR = "uploads/avatars/";

    // ─────────────────────── SEARCH ───────────────────────

    /**
     * Tìm kiếm khách hàng theo keyword (name/email/phone/cccd) và status.
     * Cả hai tham số đều optional.
     */
    public List<CustomerDTO> search(String keyword, String status) {
        List<CustomerDTO> out = customerRepository.search(keyword, status)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        return out;
    }

    /**
     * Lấy thông tin một khách hàng theo id.
     */
    public CustomerDTO getById(String id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khách hàng với id: " + id));
        return toDTO(customer);
    }

    // ─────────────────────── UPDATE ───────────────────────

    /**
     * Cập nhật thông tin khách hàng (partial update — chỉ field != null mới được ghi).
     */
    public CustomerDTO update(String id, UpdateCustomerRequest req) {
        log.info("cap nhat va luu khach hang vao DB, id={}", id);
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khách hàng với id: " + id));

        if (req.getName() != null)        customer.setName(req.getName());
        if (req.getDateOfBirth() != null) customer.setDateOfBirth(req.getDateOfBirth());
        if (req.getGender() != null)      customer.setGender(req.getGender());
        if (req.getCccd() != null)        customer.setCccd(req.getCccd());
        if (req.getPhoneNumber() != null) customer.setPhoneNumber(req.getPhoneNumber());
        if (req.getEmail() != null)       customer.setEmail(req.getEmail());
        if (req.getAddress() != null)     customer.setAddress(req.getAddress());
        if (req.getBankAccount() != null) customer.setBankAccount(req.getBankAccount());
        if (req.getBankName() != null)    customer.setBankName(req.getBankName());
        if (req.getStatus() != null)      customer.setStatus(req.getStatus());


        Customer saved = customerRepository.save(customer);
        return toDTO(saved);
    }

    /**
     * Upload / thay ảnh đại diện của khách hàng.
     * Lưu file vào thư mục uploads/avatars/ và cập nhật avatarUrl trong DB.
     */
    public CustomerDTO uploadAvatar(String id, MultipartFile file) throws IOException {
        log.info("nhan file de cap nhat avatar, id={}", id);
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khách hàng với id: " + id));

        // Tạo tên file duy nhất
        String originalName = StringUtils.cleanPath(file.getOriginalFilename() != null
                ? file.getOriginalFilename() : "avatar");
        String ext = originalName.contains(".")
                ? originalName.substring(originalName.lastIndexOf('.'))
                : ".jpg";
        String fileName = UUID.randomUUID() + ext;

        // Đảm bảo thư mục tồn tại
        Path uploadPath = Paths.get(UPLOAD_DIR);
        Files.createDirectories(uploadPath);

        // Lưu file
        Path filePath = uploadPath.resolve(fileName);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        // Cập nhật URL (serve qua /avatars/** endpoint)
        customer.setAvatarUrl("/avatars/" + fileName);
        Customer saved = customerRepository.save(customer);
        log.info("luu avatar khach hang vao DB, id={}", saved.getId());
        return toDTO(saved);
    }

    // ─────────────────────── MAPPER ───────────────────────

    private CustomerDTO toDTO(Customer c) {
        return CustomerDTO.builder()
                .id(c.getId())
                .name(c.getName())
                .dateOfBirth(c.getDateOfBirth())
                .gender(c.getGender())
                .cccd(c.getCccd())
                .phoneNumber(c.getPhoneNumber())
                .email(c.getEmail())
                .address(c.getAddress())
                .bankAccount(c.getBankAccount())
                .bankName(c.getBankName())
                .avatarUrl(c.getAvatarUrl())
                .status(c.getStatus())
                .build();
    }
}
