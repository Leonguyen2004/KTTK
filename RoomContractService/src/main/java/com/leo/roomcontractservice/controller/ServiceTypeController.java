package com.leo.roomcontractservice.controller;

import com.leo.roomcontractservice.dto.ServiceTypeDTO;
import com.leo.roomcontractservice.service.ServiceTypeManagementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/service-types")
@RequiredArgsConstructor
public class ServiceTypeController {

    private final ServiceTypeManagementService serviceTypeManagementService;

    @GetMapping
    public ResponseEntity<List<ServiceTypeDTO>> getAll() {
        return ResponseEntity.ok(serviceTypeManagementService.getAll());
    }

    @PostMapping
    public ResponseEntity<ServiceTypeDTO> create(@RequestBody ServiceTypeDTO req) {
        return ResponseEntity.ok(serviceTypeManagementService.create(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ServiceTypeDTO> update(@PathVariable String id, @RequestBody ServiceTypeDTO req) {
        return ResponseEntity.ok(serviceTypeManagementService.update(id, req));
    }
}
