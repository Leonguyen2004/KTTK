package com.leo.utilityservice.service;

import com.leo.utilityservice.dto.ReadingDTO;
import com.leo.utilityservice.dto.RoomReadingStatusDTO;

import java.util.List;

public interface UtilityReadingService {

    List<RoomReadingStatusDTO> getRoomStatuses(int month, int year);

    List<ReadingDTO> getByContractAndMonth(String contractId, int month, int year);

    List<ReadingDTO> saveReadings(List<ReadingDTO> req);

    String uploadImage(String serviceTypeId, org.springframework.web.multipart.MultipartFile file);

    boolean isComplete(String contractId, int month, int year);
}
