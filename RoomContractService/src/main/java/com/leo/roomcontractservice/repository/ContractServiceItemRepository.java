package com.leo.roomcontractservice.repository;

import com.leo.roomcontractservice.model.ContractServiceItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ContractServiceItemRepository extends JpaRepository<ContractServiceItem, String> {

    List<ContractServiceItem> findByContractId(String contractId);

    /**
     * Find the most recent ContractServiceItem for a given contract + service type
     * that became effective on or before the given month/year.
     */
    @Query("""
            SELECT csi FROM ContractServiceItem csi
            WHERE csi.contractId = :contractId
              AND csi.serviceTypeId = :serviceTypeId
              AND FUNCTION('YEAR', csi.effectiveFrom) < :year
                OR (FUNCTION('YEAR', csi.effectiveFrom) = :year
                    AND FUNCTION('MONTH', csi.effectiveFrom) <= :month)
            ORDER BY csi.effectiveFrom DESC
            LIMIT 1
            """)
    Optional<ContractServiceItem> findEffective(
            @Param("contractId") String contractId,
            @Param("serviceTypeId") String serviceTypeId,
            @Param("month") int month,
            @Param("year") int year
    );
}
