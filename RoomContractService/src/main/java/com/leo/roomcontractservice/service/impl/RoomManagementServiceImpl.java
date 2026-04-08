package com.leo.roomcontractservice.service.impl;

import com.leo.roomcontractservice.dto.ContractDTO;
import com.leo.roomcontractservice.dto.RoomDTO;
import com.leo.roomcontractservice.model.BoardingHouse2;
import com.leo.roomcontractservice.model.ContractStatus;
import com.leo.roomcontractservice.model.Room2;
import com.leo.roomcontractservice.repository.ContractRepository;
import com.leo.roomcontractservice.repository.RoomRepository;
import com.leo.roomcontractservice.service.RoomManagementService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoomManagementServiceImpl implements RoomManagementService {

    private static final Logger log = LoggerFactory.getLogger(RoomManagementServiceImpl.class);

    private final RoomRepository roomRepo;
    private final ContractRepository contractRepository;

    @Override
    public List<RoomDTO> getAll() {
        return roomRepo.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public RoomDTO getById(String id) {
        Room2 room = roomRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Room not found: " + id));
        return toDTO(room);
    }

    @Override
    public RoomDTO create(RoomDTO req) {
        log.info("luu phong moi vao DB, id={}", req.getId());
        Room2 room = Room2.builder()
                .id(req.getId())
                .name(req.getName())
                .basePrice(req.getBasePrice())
                .maxTenants(req.getMaxTenants())
                .status(req.getStatus())
                .boardingHouseId(req.getBoardingHouseId())
                .build();
        return toDTO(roomRepo.save(room));
    }

    @Override
    public RoomDTO update(String id, RoomDTO req) {
        log.info("cap nhat va luu phong vao DB, id={}", id);
        Room2 room = roomRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Room not found: " + id));
        room.setName(req.getName());
        room.setBasePrice(req.getBasePrice());
        room.setMaxTenants(req.getMaxTenants());
        room.setStatus(req.getStatus());
        return toDTO(roomRepo.save(room));
    }

    @Override
    public ContractDTO getActiveContract(String roomId) {
        return contractRepository.findByRoomIdAndStatus(roomId, ContractStatus.ACTIVE)
                .map(c -> ContractDTO.builder()
                        .id(c.getId())
                        .startDate(c.getStartDate())
                        .endDate(c.getEndDate())
                        .priceSnapshot(c.getPriceSnapshot())
                        .deposit(c.getDeposit())
                        .status(c.getStatus())
                        .roomId(c.getRoomId())
                        .build())
                .orElse(null);
    }

    private RoomDTO toDTO(Room2 room) {
        return RoomDTO.builder()
                .id(room.getId())
                .name(room.getName())
                .basePrice(room.getBasePrice())
                .maxTenants(room.getMaxTenants())
                .status(room.getStatus())
                .boardingHouseId(room.getBoardingHouseId())
                .build();
    }
}
