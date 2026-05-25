package com.mylibrary.service;

import com.mylibrary.dto.DashboardDTO;
import com.mylibrary.dto.EmprestimoDTO;
import com.mylibrary.dto.EmprestimoRequest;
import com.mylibrary.enums.StatusLivro;
import com.mylibrary.model.Emprestimo;
import com.mylibrary.model.Livro;
import com.mylibrary.repository.EmprestimoRepository;
import com.mylibrary.repository.LivroRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class EmprestimoService {

    private final EmprestimoRepository emprestimoRepo;
    private final LivroRepository livroRepo;

    public EmprestimoService(EmprestimoRepository emprestimoRepo, LivroRepository livroRepo) {
        this.emprestimoRepo = emprestimoRepo;
        this.livroRepo = livroRepo;
    }

    @Transactional(readOnly = true)
    public List<EmprestimoDTO> listarTodos() {
        return emprestimoRepo.findAll().stream().map(EmprestimoDTO::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EmprestimoDTO> listarAtivos() {
        return emprestimoRepo.findByDevolvidoFalse().stream().map(EmprestimoDTO::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EmprestimoDTO> listarAtrasados() {
        return emprestimoRepo.findAtrasados(LocalDate.now()).stream().map(EmprestimoDTO::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EmprestimoDTO> historicoPorLivro(Long livroId) {
        return emprestimoRepo.findByLivroId(livroId).stream().map(EmprestimoDTO::from).collect(Collectors.toList());
    }

    // CA03.1-3: emprestar; RN05+RN07
    public EmprestimoDTO emprestar(EmprestimoRequest req) {
        Livro livro = livroRepo.findById(req.getLivroId())
            .orElseThrow(() -> new IllegalArgumentException("Livro não encontrado"));

        // RN07 / CA03.7 — não emprestar livro já emprestado
        if (livro.getStatus() == StatusLivro.EMPRESTADO) {
            throw new IllegalStateException("O livro '" + livro.getTitulo() + "' já está emprestado.");
        }

        // CA03.2 — mudar status para EMPRESTADO
        livro.setStatus(StatusLivro.EMPRESTADO);
        livroRepo.save(livro);

        Emprestimo e = new Emprestimo(livro, req.getNomePessoa(), req.getTelefone(), req.getDataDevolucaoPrevista());
        return EmprestimoDTO.from(emprestimoRepo.save(e));
    }

    // CA03.4-6: devolver; RN06+RN08 (CA03.8)
    public EmprestimoDTO devolver(Long id) {
        Emprestimo e = emprestimoRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Empréstimo não encontrado"));

        // CA03.8 — não devolver livro disponível
        if (e.isDevolvido()) {
            throw new IllegalStateException("Este empréstimo já foi encerrado.");
        }

        Livro livro = e.getLivro();
        if (livro.getStatus() == StatusLivro.DISPONIVEL) {
            throw new IllegalStateException("O livro já está disponível.");
        }

        // CA03.5 + CA03.6
        livro.setStatus(StatusLivro.DISPONIVEL);
        livroRepo.save(livro);
        e.setDevolvido(true);
        e.setDataDevolucaoEfetiva(LocalDate.now());
        return EmprestimoDTO.from(emprestimoRepo.save(e));
    }

    // RF05 — Dashboard
    @Transactional(readOnly = true)
    public DashboardDTO dashboard() {
        long total = livroRepo.count();
        long disponiveis = livroRepo.countByStatus(StatusLivro.DISPONIVEL);
        long emprestados = livroRepo.countByStatus(StatusLivro.EMPRESTADO);
        long ativos = emprestimoRepo.countByDevolvidoFalse();
        List<EmprestimoDTO> ultimos = emprestimoRepo.findTop5ByOrderByDataEmprestimoDesc()
            .stream().map(EmprestimoDTO::from).collect(Collectors.toList());
        return new DashboardDTO(total, disponiveis, emprestados, ativos, ultimos);
    }
}
