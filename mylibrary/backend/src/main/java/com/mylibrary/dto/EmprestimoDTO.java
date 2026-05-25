package com.mylibrary.dto;

import com.mylibrary.model.Emprestimo;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

// DTO para retorno de empréstimo com dias de atraso calculado
public class EmprestimoDTO {
    private Long id;
    private Long livroId;
    private String livroTitulo;
    private String livroAutor;
    private String nomePessoa;
    private String telefone;
    private LocalDate dataEmprestimo;
    private LocalDate dataDevolucaoPrevista;
    private LocalDate dataDevolucaoEfetiva;
    private boolean devolvido;
    private long diasAtraso;

    public static EmprestimoDTO from(Emprestimo e) {
        EmprestimoDTO dto = new EmprestimoDTO();
        dto.id = e.getId();
        dto.livroId = e.getLivro().getId();
        dto.livroTitulo = e.getLivro().getTitulo();
        dto.livroAutor = e.getLivro().getAutor();
        dto.nomePessoa = e.getNomePessoa();
        dto.telefone = e.getTelefone();
        dto.dataEmprestimo = e.getDataEmprestimo();
        dto.dataDevolucaoPrevista = e.getDataDevolucaoPrevista();
        dto.dataDevolucaoEfetiva = e.getDataDevolucaoEfetiva();
        dto.devolvido = e.isDevolvido();
        // Calcula dias de atraso (RN08)
        if (!e.isDevolvido() && e.getDataDevolucaoPrevista() != null) {
            long dias = ChronoUnit.DAYS.between(e.getDataDevolucaoPrevista(), LocalDate.now());
            dto.diasAtraso = Math.max(0, dias);
        }
        return dto;
    }

    public Long getId() { return id; }
    public Long getLivroId() { return livroId; }
    public String getLivroTitulo() { return livroTitulo; }
    public String getLivroAutor() { return livroAutor; }
    public String getNomePessoa() { return nomePessoa; }
    public String getTelefone() { return telefone; }
    public LocalDate getDataEmprestimo() { return dataEmprestimo; }
    public LocalDate getDataDevolucaoPrevista() { return dataDevolucaoPrevista; }
    public LocalDate getDataDevolucaoEfetiva() { return dataDevolucaoEfetiva; }
    public boolean isDevolvido() { return devolvido; }
    public long getDiasAtraso() { return diasAtraso; }
}
