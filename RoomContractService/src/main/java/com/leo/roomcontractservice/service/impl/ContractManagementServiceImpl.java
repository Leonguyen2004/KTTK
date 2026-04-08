package com.leo.roomcontractservice.service.impl;

import com.leo.roomcontractservice.dto.ContractDTO;
import com.leo.roomcontractservice.dto.ContractServiceItemDTO;
import com.leo.roomcontractservice.model.Contract2;
import com.leo.roomcontractservice.model.ContractStatus;
import com.leo.roomcontractservice.model.ContractServiceItem;
import com.leo.roomcontractservice.model.Room2;
import com.leo.roomcontractservice.repository.ContractRepository;
import com.leo.roomcontractservice.repository.ContractServiceItemRepository;
import com.leo.roomcontractservice.repository.RoomRepository;
import com.leo.roomcontractservice.service.ContractManagementService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ContractManagementServiceImpl implements ContractManagementService {

    private static final Logger log = LoggerFactory.getLogger(ContractManagementServiceImpl.class);

    private final ContractRepository contractRepo;
    private final ContractServiceItemRepository contractServiceItemRepo;
    private final RoomRepository roomRepo;

    @Override
    public List<ContractDTO> getAll() {
        return contractRepo.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public ContractDTO getById(String id) {
        Contract2 contract = contractRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Contract not found: " + id));
        return toDTO(contract);
    }

    @Override
    public ContractDTO create(ContractDTO req) {
        Contract2 contract = Contract2.builder()
                .id(req.getId())
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .priceSnapshot(req.getPriceSnapshot())
                .deposit(req.getDeposit())
                .status(ContractStatus.ACTIVE)
                .roomId(req.getRoomId())
                .build();
        return toDTO(contractRepo.save(contract));
    }

    @Override
    public ContractDTO terminate(String id) {
        Contract2 contract = contractRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Contract not found: " + id));
        contract.setStatus(ContractStatus.EXPIRED);
        return toDTO(contractRepo.save(contract));
    }

    @Override
    public List<ContractDTO> getAllActive() {
        return contractRepo.findAllByStatus(ContractStatus.ACTIVE).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ContractServiceItemDTO> getContractItems(String contractId) {
        return contractServiceItemRepo.findByContractId(contractId).stream()
                .map(this::toItemDTO)
                .collect(Collectors.toList());
    }

    private ContractDTO toDTO(Contract2 c) {
        String roomName = null;
        if (c.getRoomId() != null) {
            log.info("ContractService.toDTO -> READ DB room id={} (to fill roomName)", c.getRoomId());
            roomName = roomRepo.findById(c.getRoomId())
                    .map(Room2::getName)
                    .orElse(null);
        }

        return ContractDTO.builder()
                .id(c.getId())
                .startDate(c.getStartDate())
                .endDate(c.getEndDate())
                .priceSnapshot(c.getPriceSnapshot())
                .deposit(c.getDeposit())
                .status(c.getStatus())
                .roomId(c.getRoomId())
                .roomName(roomName)
                .tenantName(c.getUserId())
                .build();
    }

    private ContractServiceItemDTO toItemDTO(ContractServiceItem item) {
        return ContractServiceItemDTO.builder()
                .id(item.getId())
                .unitPrice(item.getUnitPrice())
                .quantity(item.getQuantity())
                .effectiveFrom(item.getEffectiveFrom())
                .contractId(item.getContractId())
                .serviceTypeId(item.getServiceTypeId())
                .build();
    }
}
