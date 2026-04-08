package com.leo.roomcontractservice.service;

import com.leo.roomcontractservice.dto.ServiceTypeDTO;

import java.util.List;

public interface ServiceTypeManagementService {
    List<ServiceTypeDTO> getAll();
    ServiceTypeDTO create(ServiceTypeDTO req);
    ServiceTypeDTO update(String id, ServiceTypeDTO req);
}
