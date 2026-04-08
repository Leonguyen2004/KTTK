package com.leo.utilityservice.repository;

import com.leo.utilityservice.model.UtilityReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UtilityReadingRepository extends JpaRepository<UtilityReading, String> {

    List<UtilityReading> findByContractIdAndMonthAndYear(String contractId, int month, int year);

    boolean existsByContractIdAndServiceTypeIdAndMonthAndYear(
            String contractId, String serviceTypeId, int month, int year);
}
