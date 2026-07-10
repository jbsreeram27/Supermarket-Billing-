package com.spencer.billing.controller;

import com.spencer.billing.dto.BillRequest;
import com.spencer.billing.model.Bill;
import com.spencer.billing.repository.BillRepository;
import com.spencer.billing.service.BillService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/bills")
public class BillController {

    private final BillService billService;
    private final BillRepository billRepository;

    public BillController(BillService billService, BillRepository billRepository) {
        this.billService = billService;
        this.billRepository = billRepository;
    }

    @GetMapping
    public List<Bill> list() {
        return billRepository.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/{id}")
    public Bill get(@PathVariable Long id) {
        return billRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bill not found"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Bill create(@Valid @RequestBody BillRequest request) {
        return billService.createBill(request);
    }
}
