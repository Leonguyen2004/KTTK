package com.leo.roomcontractservice.controller;

import com.leo.roomcontractservice.dto.ContractDTO;
import com.leo.roomcontractservice.dto.RoomDTO;
import com.leo.roomcontractservice.service.RoomManagementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rooms")
@RequiredArgsConstructor
public class RoomController {

    private final RoomManagementService roomManagementService;

    @GetMapping
    public ResponseEntity<List<RoomDTO>> getAll() {
        return ResponseEntity.ok(roomManagementService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<RoomDTO> getById(@PathVariable String id) {
        return ResponseEntity.ok(roomManagementService.getById(id));
    }

    @PostMapping
    public ResponseEntity<RoomDTO> create(@RequestBody RoomDTO req) {
        return ResponseEntity.ok(roomManagementService.create(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RoomDTO> update(@PathVariable String id, @RequestBody RoomDTO req) {
        return ResponseEntity.ok(roomManagementService.update(id, req));
    }

    @GetMapping("/{roomId}/active-contract")
    public ResponseEntity<ContractDTO> getActiveContract(@PathVariable String roomId) {
        return ResponseEntity.ok(roomManagementService.getActiveContract(roomId));
    }
}
