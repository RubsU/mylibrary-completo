package com.mylibrary.repository;

import com.mylibrary.model.Emprestimo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface EmprestimoRepository extends JpaRepository<Emprestimo, Long> {

    List<Emprestimo> findByDevolvidoFalse();
    List<Emprestimo> findByLivroId(Long livroId);
    Optional<Emprestimo> findFirstByLivroIdAndDevolvidoFalse(Long livroId);
    boolean existsByLivroIdAndDevolvidoFalse(Long livroId);
    long countByDevolvidoFalse();

    // RF06 — atrasados: prevista < hoje E não devolvido (RN08)
    @Query("SELECT e FROM Emprestimo e WHERE e.devolvido = false " +
           "AND e.dataDevolucaoPrevista IS NOT NULL " +
           "AND e.dataDevolucaoPrevista < :hoje")
    List<Emprestimo> findAtrasados(@org.springframework.data.repository.query.Param("hoje") LocalDate hoje);

    // RF05 — 5 últimos empréstimos
    List<Emprestimo> findTop5ByOrderByDataEmprestimoDesc();
}
