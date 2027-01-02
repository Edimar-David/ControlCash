package com.novaStack.backend.controller;

import com.novaStack.backend.dto.transactions.SummaryDTO;
import com.novaStack.backend.dto.transactions.TransactionRequestDTO;
import com.novaStack.backend.dto.transactions.TransactionResponseDTO;
import com.novaStack.backend.model.TYPE;
import com.novaStack.backend.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/transactions")
public class TransactionController {

    @Autowired
    TransactionService service;



    @PostMapping
    public ResponseEntity<TransactionResponseDTO> create(@Valid @RequestBody TransactionRequestDTO dto){

        TransactionResponseDTO response = service.create(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

//    @GetMapping
//    public ResponseEntity<List<Transaction>> findAll() {
//        return ResponseEntity.ok(service.findAll());
//    }

    @GetMapping("/summary")
    public ResponseEntity<SummaryDTO> getSummary(@RequestParam(required = false) Integer month, @RequestParam(required = false) Integer year) {

       SummaryDTO summary = service.summary(month, year);
        return ResponseEntity.ok().body(summary);
    }

    @GetMapping
    public List<TransactionResponseDTO> getPageTransactions(@RequestParam (required = false) LocalDate startDate,
                                                            @RequestParam (required = false) LocalDate endDate,
                                                            @RequestParam (required = false) TYPE type,
                                                            @RequestParam (required = false) Integer page,
                                                            @RequestParam (required = false) Integer size){

        return service.getPageTransactions(startDate, endDate, type, page, size);
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<?> findById(@PathVariable Long id) {
            return ResponseEntity.ok(service.findById(id));
    }


    @PutMapping("/{id:\\d+}")
    public ResponseEntity<TransactionResponseDTO> update(@PathVariable Long id, @Valid @RequestBody TransactionRequestDTO dto) {

        TransactionResponseDTO transaction = service.update(id, dto);
        return ResponseEntity.ok().body(transaction);
    }


    @DeleteMapping("/{id:\\d+}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();


    }

}
