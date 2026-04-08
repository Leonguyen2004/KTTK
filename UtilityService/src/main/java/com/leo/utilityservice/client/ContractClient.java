package com.leo.utilityservice.client;

import com.leo.utilityservice.dto.ContractDTO;
import com.leo.utilityservice.dto.ContractServiceItemDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "ContractClient", url = "http://localhost:8082")
public interface ContractClient {

    @GetMapping("/contracts/active")
    List<ContractDTO> getAllActive();

    @GetMapping("/contracts/{id}")
    ContractDTO getById(@PathVariable("id") String id);

    @GetMapping("/contracts/{contractId}/items")
    List<ContractServiceItemDTO> getContractItems(@PathVariable("contractId") String contractId);
}
