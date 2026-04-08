package com.leo.invoiceservice.client;

import com.leo.invoiceservice.dto.ContractDTO;
import com.leo.invoiceservice.dto.ContractServiceItemDTO;
import com.leo.invoiceservice.dto.ServiceTypeDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "ContractClient", url = "http://localhost:8082")
public interface ContractClient {

    @GetMapping("/contracts/{id}")
    ContractDTO getById(@PathVariable("id") String id);

    @GetMapping("/contracts/active")
    List<ContractDTO> getAllActive();

    @GetMapping("/contracts/{id}/items")
    List<ContractServiceItemDTO> getContractItems(@PathVariable("id") String id);

    @GetMapping("/service-types")
    List<ServiceTypeDTO> getAllServiceTypes();
}
