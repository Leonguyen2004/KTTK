package com.leo.utilityservice.service;

import com.leo.utilityservice.client.ContractClient;
import com.leo.utilityservice.client.ServiceTypeClient;
import com.leo.utilityservice.dto.*;
import com.leo.utilityservice.model.UtilityReading;
import com.leo.utilityservice.repository.UtilityReadingRepository;
import com.leo.utilityservice.util.UtilityMeterFilter;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UtilityReadingServiceImpl implements UtilityReadingService {

    private static final Logger log = LoggerFactory.getLogger(UtilityReadingServiceImpl.class);

    private final UtilityReadingRepository readingRepo;
    private final ContractClient contractClient;
    private final ServiceTypeClient serviceTypeClient;

    @Override
    public List<RoomReadingStatusDTO> getRoomStatuses(int month, int year) {
        List<ContractDTO> contracts = contractClient.getAllActive();
        return contracts.stream()
                .map(contract -> RoomReadingStatusDTO.builder()
                        .contractId(contract.getId())
                        .roomName(contract.getRoomName())
                        .complete(isComplete(contract.getId(), month, year))
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    public List<ReadingDTO> getByContractAndMonth(String contractId, int month, int year) {

        Map<String, ServiceTypeDTO> typesById = serviceTypeClient.getAll().stream()
                .collect(Collectors.toMap(ServiceTypeDTO::getId, st -> st, (a, b) -> a));
        log.info("Lay ra chi so dien nuoc theo thang va contract");
        return readingRepo.findByContractIdAndMonthAndYear(contractId, month, year)
                .stream()
                .filter(r -> UtilityMeterFilter.isMetered(typesById.get(r.getServiceTypeId())))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

//    @Override
//    public List<ReadingDTO> saveReadings(List<ReadingDTO> req) {
//        if (req == null || req.isEmpty()) {
//            return List.of();
//        }
//        String contractId = req.get(0).getContractId();
//        List<ContractServiceItemDTO> items = contractClient.getContractItems(contractId);
//        Set<String> typeIdsOnContract = items.stream()
//                .map(ContractServiceItemDTO::getServiceTypeId)
//                .filter(Objects::nonNull)
//                .collect(Collectors.toSet());
//
//        Map<String, ServiceTypeDTO> typesById = serviceTypeClient.getAll().stream()
//                .collect(Collectors.toMap(ServiceTypeDTO::getId, st -> st, (a, b) -> a));
//
//        List<ReadingDTO> allowed = req.stream()
//                .filter(dto -> {
//                    if (dto.getServiceTypeId() == null) {
//                        return false;
//                    }
//                    if (!typeIdsOnContract.contains(dto.getServiceTypeId())) {
//                        return false;
//                    }
//                    ServiceTypeDTO st = typesById.get(dto.getServiceTypeId());
//                    return UtilityMeterFilter.isMetered(st);
//                })
//                .collect(Collectors.toList());
//
//        List<UtilityReading> entities = allowed.stream()
//                .map(dto -> UtilityReading.builder()
//                        .id(dto.getId() != null ? dto.getId() : UUID.randomUUID().toString())
//                        .contractId(dto.getContractId())
//                        .serviceTypeId(dto.getServiceTypeId())
//                        .month(dto.getMonth())
//                        .year(dto.getYear())
//                        .oldIndex(dto.getOldIndex())
//                        .newIndex(dto.getNewIndex())
//                        .imageProofUrl(dto.getImageProofUrl())
//                        .build())
//                .collect(Collectors.toList());
//
//        return readingRepo.saveAll(entities)
//                .stream()
//                .map(this::toDTO)
//                .collect(Collectors.toList());
//    }

    @Override
    public List<ReadingDTO> saveReadings(List<ReadingDTO> req) {
        if (req == null || req.isEmpty()) {
            return List.of();
        }

        // Chuyển đổi thẳng từ DTO sang Entity mà không qua kiểm tra
        List<UtilityReading> entities = req.stream()
                .map(dto -> UtilityReading.builder()
                        .id(dto.getId() != null ? dto.getId() : UUID.randomUUID().toString())
                        .contractId(dto.getContractId())
                        .serviceTypeId(dto.getServiceTypeId())
                        .month(dto.getMonth())
                        .year(dto.getYear())
                        .oldIndex(dto.getOldIndex())
                        .newIndex(dto.getNewIndex())
                        .imageProofUrl(dto.getImageProofUrl())
                        .build())
                .collect(Collectors.toList());

        // Lưu vào DB và trả về danh sách DTO
        log.info("UtilityReadingService.saveReadings -> WRITE DB utility_reading count={}", entities.size());
        log.info("chi so dau tien cu={}, moi={} ", req.get(0).getOldIndex(), req.get(0).getNewIndex());
        log.info("chi so thu hai cu={}, moi={} ", req.get(1).getOldIndex(), req.get(1).getNewIndex());
        List<ReadingDTO> out = readingRepo.saveAll(entities)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());

        return out;
    }

    @Override
    public String uploadImage(String serviceTypeId, MultipartFile file) {
        try {
            String uploadDir = "uploads/readings/";
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            String filename = serviceTypeId + "_" + UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path filePath = uploadPath.resolve(filename);
            Files.copy(file.getInputStream(), filePath);
            return uploadDir + filename;
        } catch (IOException e) {
            throw new RuntimeException("Failed to upload image: " + e.getMessage(), e);
        }
    }

    @Override
    public boolean isComplete(String contractId, int month, int year) {
        Map<String, ServiceTypeDTO> typesById = serviceTypeClient.getAll().stream()
                .collect(Collectors.toMap(ServiceTypeDTO::getId, st -> st, (a, b) -> a));
        List<ContractServiceItemDTO> items = contractClient.getContractItems(contractId);
        return items.stream()
                .filter(item -> UtilityMeterFilter.isMetered(typesById.get(item.getServiceTypeId())))
                .map(ContractServiceItemDTO::getServiceTypeId)
                .filter(Objects::nonNull)
                .distinct()
                .allMatch(typeId -> readingRepo.existsByContractIdAndServiceTypeIdAndMonthAndYear(
                        contractId, typeId, month, year));
    }

    private ReadingDTO toDTO(UtilityReading r) {
        return ReadingDTO.builder()
                .id(r.getId())
                .contractId(r.getContractId())
                .serviceTypeId(r.getServiceTypeId())
                .month(r.getMonth())
                .year(r.getYear())
                .oldIndex(r.getOldIndex())
                .newIndex(r.getNewIndex())
                .imageProofUrl(r.getImageProofUrl())
                .build();
    }
}
