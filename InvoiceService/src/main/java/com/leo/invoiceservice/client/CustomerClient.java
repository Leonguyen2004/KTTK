package com.leo.invoiceservice.client;

import com.leo.invoiceservice.dto.CustomerDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "CustomerClient", url = "http://localhost:8084")
public interface CustomerClient {

    @GetMapping("/customers/{id}")
    CustomerDTO getById(@PathVariable("id") String id);
}

