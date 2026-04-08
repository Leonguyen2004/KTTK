package com.leo.roomcontractservice.service;

import com.leo.roomcontractservice.dto.ContractDTO;
import com.leo.roomcontractservice.dto.RoomDTO;

import java.util.List;

public interface RoomManagementService {
    List<RoomDTO> getAll();
    RoomDTO getById(String id);
    RoomDTO create(RoomDTO req);
    RoomDTO update(String id, RoomDTO req);
    ContractDTO getActiveContract(String roomId);
}
