package com.leo.roomcontractservice.repository;

import com.leo.roomcontractservice.model.Contract2;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ContractRepository extends JpaRepository<Contract2, String> {

    Optional<Contract2> findByRoomIdAndStatus(String roomId, com.leo.roomcontractservice.model.ContractStatus status);

    List<Contract2> findAllByStatus(com.leo.roomcontractservice.model.ContractStatus status);
}
