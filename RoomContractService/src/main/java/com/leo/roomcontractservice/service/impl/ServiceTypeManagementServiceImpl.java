package com.leo.roomcontractservice.service.impl;

import com.leo.roomcontractservice.dto.ServiceTypeDTO;
import com.leo.roomcontractservice.model.ServiceType;
import com.leo.roomcontractservice.repository.ServiceTypeRepository;
import com.leo.roomcontractservice.service.ServiceTypeManagementService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ServiceTypeManagementServiceImpl implements ServiceTypeManagementService {

    private static final Logger log = LoggerFactory.getLogger(ServiceTypeManagementServiceImpl.class);

    private final ServiceTypeRepository serviceTypeRepo;

    @Override
    public List<ServiceTypeDTO> getAll() {
        return serviceTypeRepo.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public ServiceTypeDTO create(ServiceTypeDTO req) {
        log.info("luu loai dich vu moi vao DB, id={}", req.getId());
        ServiceType entity = ServiceType.builder()
                .id(req.getId())
                .name(req.getName())
                .basePrice(req.getBasePrice())
                .unit(req.getUnit())
                .type(req.getType())
                .build();
        return toDTO(serviceTypeRepo.save(entity));
    }

    @Override
    public ServiceTypeDTO update(String id, ServiceTypeDTO req) {
        log.info("cap nhat va luu loai dich vu vao DB, id={}", id);
        ServiceType entity = serviceTypeRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("ServiceType not found: " + id));
        entity.setName(req.getName());
        entity.setBasePrice(req.getBasePrice());
        entity.setUnit(req.getUnit());
        entity.setType(req.getType());
        return toDTO(serviceTypeRepo.save(entity));
    }

    private ServiceTypeDTO toDTO(ServiceType s) {
        return ServiceTypeDTO.builder()
                .id(s.getId())
                .name(s.getName())
                .basePrice(s.getBasePrice())
                .unit(s.getUnit())
                .type(s.getType())
                .build();
    }
}
