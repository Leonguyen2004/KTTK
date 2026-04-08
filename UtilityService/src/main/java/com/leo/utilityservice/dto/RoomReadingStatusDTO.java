package com.leo.utilityservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomReadingStatusDTO {
    private String contractId;
    private String roomName;
    private boolean complete;
}
