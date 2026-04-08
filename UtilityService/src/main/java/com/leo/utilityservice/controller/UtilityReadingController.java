package com.leo.utilityservice.controller;

import com.leo.utilityservice.dto.ReadingDTO;
import com.leo.utilityservice.dto.RoomReadingStatusDTO;
import com.leo.utilityservice.service.UtilityReadingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/readings")
@RequiredArgsConstructor
public class UtilityReadingController {

    private final UtilityReadingService utilityReadingService;

    @GetMapping("/statuses")
    public ResponseEntity<List<RoomReadingStatusDTO>> getRoomStatuses(
            @RequestParam int month,
            @RequestParam int year) {
        return ResponseEntity.ok(utilityReadingService.getRoomStatuses(month, year));
    }

    @GetMapping
    public ResponseEntity<List<ReadingDTO>> getReadings(
            @RequestParam String contractId,
            @RequestParam int month,
            @RequestParam int year) {
        return ResponseEntity.ok(utilityReadingService.getByContractAndMonth(contractId, month, year));
    }

    @PostMapping
    public ResponseEntity<List<ReadingDTO>> saveReadings(@RequestBody List<ReadingDTO> req) {
        return ResponseEntity.ok(utilityReadingService.saveReadings(req));
    }

    @PostMapping("/upload")
    public ResponseEntity<String> uploadImage(
            @RequestParam String serviceTypeId,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(utilityReadingService.uploadImage(serviceTypeId, file));
    }

    @GetMapping("/complete")
    public ResponseEntity<Boolean> isComplete(
            @RequestParam String contractId,
            @RequestParam int month,
            @RequestParam int year) {
        return ResponseEntity.ok(utilityReadingService.isComplete(contractId, month, year));
    }
}
