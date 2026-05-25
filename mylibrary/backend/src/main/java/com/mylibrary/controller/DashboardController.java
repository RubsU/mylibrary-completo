package com.mylibrary.controller;

import com.mylibrary.service.EmprestimoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

// RF05 — Dashboard
@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final EmprestimoService service;

    public DashboardController(EmprestimoService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<?> dashboard() {
        return ResponseEntity.ok(service.dashboard());
    }
}
