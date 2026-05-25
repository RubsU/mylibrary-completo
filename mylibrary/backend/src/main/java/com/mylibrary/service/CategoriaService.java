package com.mylibrary.service;

import com.mylibrary.model.Categoria;
import com.mylibrary.repository.CategoriaRepository;
import com.mylibrary.repository.LivroRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class CategoriaService {

    private final CategoriaRepository categoriaRepo;
    private final LivroRepository livroRepo;

    public CategoriaService(CategoriaRepository categoriaRepo, LivroRepository livroRepo) {
        this.categoriaRepo = categoriaRepo;
        this.livroRepo = livroRepo;
    }

    @Transactional(readOnly = true)
    public List<Categoria> listarTodas() {
        return categoriaRepo.findAll();
    }

    @Transactional(readOnly = true)
    public Categoria buscarPorId(Long id) {
        return categoriaRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Categoria não encontrada: " + id));
    }

    // CA01.2 - criar; RN01 - nome único
    public Categoria salvar(Categoria categoria) {
        if (categoriaRepo.existsByNomeIgnoreCase(categoria.getNome())) {
            throw new IllegalArgumentException("Já existe uma categoria com o nome '" + categoria.getNome() + "'");
        }
        return categoriaRepo.save(categoria);
    }

    // CA01.3/CA01.4 - excluir; RN02 - não excluir com livros
    public void excluir(Long id) {
        Categoria c = buscarPorId(id);
        if (livroRepo.existsByCategoriaId(id)) {
            throw new IllegalStateException("Não é possível excluir '" + c.getNome() + "': possui livros cadastrados.");
        }
        categoriaRepo.delete(c);
    }
}
