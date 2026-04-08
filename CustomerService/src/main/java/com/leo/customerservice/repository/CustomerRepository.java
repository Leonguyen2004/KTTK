package com.leo.customerservice.repository;

import com.leo.customerservice.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, String> {

    // Tìm kiếm linh hoạt theo nhiều tiêu chí (tất cả optional)
    @Query("""
            SELECT c FROM Customer c
            WHERE (:keyword IS NULL OR :keyword = ''
                   OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(c.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR c.phoneNumber LIKE CONCAT('%', :keyword, '%')
                   OR c.cccd LIKE CONCAT('%', :keyword, '%'))
              AND (:status IS NULL OR :status = '' OR c.status = :status)
            """)
    List<Customer> search(@Param("keyword") String keyword,
                          @Param("status") String status);

    boolean existsByCccd(String cccd);

    boolean existsByPhoneNumber(String phoneNumber);

    boolean existsByEmail(String email);
}
