package com.mylibrary.controller;

import com.mylibrary.enums.StatusLivro;
import com.mylibrary.model.Livro;
import com.mylibrary.service.LivroService;
import com.mylibrary.service.EmprestimoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/livros")
public class LivroController {

    private final LivroService livroService;
    private final EmprestimoService emprestimoService;

    public LivroController(LivroService livroService, EmprestimoService emprestimoService) {
        this.livroService = livroService;
        this.emprestimoService = emprestimoService;
    }

    // CA02.3 + CA02.4 — filtros e busca combinados
    @GetMapping
    public ResponseEntity<List<Livro>> listar(
            @RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false) StatusLivro status,
            @RequestParam(required = false) String busca) {
        return ResponseEntity.ok(livroService.listar(categoriaId, status, busca));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Livro> buscar(@PathVariable Long id) {
        return ResponseEntity.ok(livroService.buscarPorId(id));
    }

    // CA02.7 — histórico de empréstimos do livro
    @GetMapping("/{id}/emprestimos")
    public ResponseEntity<?> historico(@PathVariable Long id) {
        return ResponseEntity.ok(emprestimoService.historicoPorLivro(id));
    }

    // CA02.1 + CA02.2
    @PostMapping
    public ResponseEntity<?> criar(@Valid @RequestBody Livro livro) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(livroService.salvar(livro));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("erro", e.getMessage()));
        }
    }

    // CA02.5 / CA02.6
    @DeleteMapping("/{id}")
    public ResponseEntity<?> excluir(@PathVariable Long id) {
        try {
            livroService.excluir(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("erro", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        }
    }
}
