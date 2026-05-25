package com.mylibrary.repository;

import com.mylibrary.enums.StatusLivro;
import com.mylibrary.model.Livro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface LivroRepository extends JpaRepository<Livro, Long> {

    List<Livro> findByCategoriaId(Long categoriaId);
    List<Livro> findByStatus(StatusLivro status);
    List<Livro> findByCategoriaIdAndStatus(Long categoriaId, StatusLivro status);
    boolean existsByCategoriaId(Long categoriaId);
    long countByStatus(StatusLivro status);

    @Query("SELECT l FROM Livro l WHERE " +
           "LOWER(l.titulo) LIKE LOWER(CONCAT('%',:t,'%')) OR " +
           "LOWER(l.autor)  LIKE LOWER(CONCAT('%',:t,'%'))")
    List<Livro> buscarPorTituloOuAutor(@Param("t") String termo);
}
