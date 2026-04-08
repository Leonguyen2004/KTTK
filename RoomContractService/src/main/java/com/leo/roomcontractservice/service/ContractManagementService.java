package com.leo.roomcontractservice.service;

import com.leo.roomcontractservice.dto.ContractDTO;
import com.leo.roomcontractservice.dto.ContractServiceItemDTO;

import java.util.List;

public interface ContractManagementService {
    List<ContractDTO> getAll();
    ContractDTO getById(String id);
    ContractDTO create(ContractDTO req);
    ContractDTO terminate(String id);
    List<ContractDTO> getAllActive();
    List<ContractServiceItemDTO> getContractItems(String contractId);
}
