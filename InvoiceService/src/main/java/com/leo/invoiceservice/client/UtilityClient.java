package com.leo.invoiceservice.client;

import com.leo.invoiceservice.dto.ReadingDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "UtilityClient", url = "http://localhost:8083")
public interface UtilityClient {

    @GetMapping("/readings")
    List<ReadingDTO> getReadings(
            @RequestParam("contractId") String contractId,
            @RequestParam("month") int month,
            @RequestParam("year") int year
    );

    @GetMapping("/readings/complete")
    boolean isComplete(
            @RequestParam("contractId") String contractId,
            @RequestParam("month") int month,
            @RequestParam("year") int year
    );
}
