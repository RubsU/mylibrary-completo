package com.mylibrary.service;

import com.mylibrary.enums.StatusLivro;
import com.mylibrary.model.Categoria;
import com.mylibrary.model.Livro;
import com.mylibrary.repository.CategoriaRepository;
import com.mylibrary.repository.LivroRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class LivroService {

    private final LivroRepository livroRepo;
    private final CategoriaRepository categoriaRepo;

    public LivroService(LivroRepository livroRepo, CategoriaRepository categoriaRepo) {
        this.livroRepo = livroRepo;
        this.categoriaRepo = categoriaRepo;
    }

    @Transactional(readOnly = true)
    public List<Livro> listar(Long categoriaId, StatusLivro status, String busca) {
        if (busca != null && !busca.isBlank()) {
            return livroRepo.buscarPorTituloOuAutor(busca.trim());
        }
        if (categoriaId != null && status != null) return livroRepo.findByCategoriaIdAndStatus(categoriaId, status);
        if (categoriaId != null) return livroRepo.findByCategoriaId(categoriaId);
        if (status != null) return livroRepo.findByStatus(status);
        return livroRepo.findAll();
    }

    @Transactional(readOnly = true)
    public Livro buscarPorId(Long id) {
        return livroRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Livro não encontrado: " + id));
    }

    // CA02.1 + RN03 status inicial DISPONIVEL
    public Livro salvar(Livro livro) {
        Categoria cat = categoriaRepo.findById(livro.getCategoria().getId())
            .orElseThrow(() -> new IllegalArgumentException("Categoria não encontrada"));
        livro.setCategoria(cat);
        livro.setStatus(StatusLivro.DISPONIVEL);
        return livroRepo.save(livro);
    }

    // CA02.5/CA02.6 — RN04: só excluir DISPONIVEL
    public void excluir(Long id) {
        Livro livro = buscarPorId(id);
        if (livro.getStatus() == StatusLivro.EMPRESTADO) {
            throw new IllegalStateException("Não é possível excluir '" + livro.getTitulo() + "': livro está EMPRESTADO.");
        }
        livroRepo.delete(livro);
    }
}
