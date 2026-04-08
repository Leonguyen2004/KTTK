package com.leo.utilityservice.client;

import com.leo.utilityservice.dto.ServiceTypeDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

@FeignClient(name = "ServiceTypeClient", url = "http://localhost:8082")
public interface ServiceTypeClient {

    @GetMapping("/service-types")
    List<ServiceTypeDTO> getAll();
}
