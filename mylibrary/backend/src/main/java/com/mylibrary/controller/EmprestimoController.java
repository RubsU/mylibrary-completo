package com.mylibrary.controller;

import com.mylibrary.dto.EmprestimoRequest;
import com.mylibrary.service.EmprestimoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/emprestimos")
public class EmprestimoController {

    private final EmprestimoService service;

    public EmprestimoController(EmprestimoService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<?> listarTodos() {
        return ResponseEntity.ok(service.listarTodos());
    }

    // CA03 — ativos
    @GetMapping("/ativos")
    public ResponseEntity<?> listarAtivos() {
        return ResponseEntity.ok(service.listarAtivos());
    }

    // RF06 — atrasados (CA06.1-3)
    @GetMapping("/atrasados")
    public ResponseEntity<?> listarAtrasados() {
        return ResponseEntity.ok(service.listarAtrasados());
    }

    // CA03.1-3 — emprestar
    @PostMapping("/emprestar")
    public ResponseEntity<?> emprestar(@RequestBody EmprestimoRequest req) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(service.emprestar(req));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("erro", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("erro", e.getMessage()));
        }
    }

    // CA03.4-6 — devolver
    @PostMapping("/{id}/devolver")
    public ResponseEntity<?> devolver(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(service.devolver(id));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("erro", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        }
    }
}
