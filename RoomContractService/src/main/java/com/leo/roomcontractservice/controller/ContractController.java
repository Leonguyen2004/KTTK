package com.leo.roomcontractservice.controller;

import com.leo.roomcontractservice.dto.ContractDTO;
import com.leo.roomcontractservice.dto.ContractServiceItemDTO;
import com.leo.roomcontractservice.service.ContractManagementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/contracts")
@RequiredArgsConstructor
public class ContractController {

    private final ContractManagementService contractManagementService;

    @GetMapping
    public ResponseEntity<List<ContractDTO>> getAll() {
        return ResponseEntity.ok(contractManagementService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ContractDTO> getById(@PathVariable String id) {
        return ResponseEntity.ok(contractManagementService.getById(id));
    }

    @PostMapping
    public ResponseEntity<ContractDTO> create(@RequestBody ContractDTO req) {
        return ResponseEntity.ok(contractManagementService.create(req));
    }

    @PutMapping("/{id}/terminate")
    public ResponseEntity<ContractDTO> terminate(@PathVariable String id) {
        return ResponseEntity.ok(contractManagementService.terminate(id));
    }

    @GetMapping("/active")
    public ResponseEntity<List<ContractDTO>> getAllActive() {
        return ResponseEntity.ok(contractManagementService.getAllActive());
    }

    @GetMapping("/{contractId}/items")
    public ResponseEntity<List<ContractServiceItemDTO>> getContractItems(@PathVariable String contractId) {
        return ResponseEntity.ok(contractManagementService.getContractItems(contractId));
    }
}
