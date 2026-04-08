package com.leo.roomcontractservice.client;

import com.leo.roomcontractservice.dto.ContractDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/**
 * Example Feign Client using a hard-coded URL.
 * Swap the url value for the actual service URL when known.
 * This client can be used by other services to call RoomContractService.
 */
@FeignClient(name = "roomContractClient", url = "http://localhost:8081")
public interface RoomContractClient {

    @GetMapping("/contracts/{id}")
    ContractDTO getContractById(@PathVariable("id") String id);

    @GetMapping("/rooms/{roomId}/active-contract")
    ContractDTO getActiveContractByRoom(@PathVariable("roomId") String roomId);
}
