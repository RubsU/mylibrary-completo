package com.mylibrary.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

@Entity
@Table(name = "emprestimos")
public class Emprestimo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "livro_id", nullable = false)
    private Livro livro;

    @NotBlank(message = "Nome da pessoa é obrigatório")
    @Column(nullable = false, length = 150)
    private String nomePessoa;

    @Column(length = 20)
    private String telefone;

    @Column(nullable = false)
    private LocalDate dataEmprestimo;

    // CA03.3 - data prevista para devolução
    private LocalDate dataDevolucaoPrevista;

    // CA03.6 - data efetiva de devolução
    private LocalDate dataDevolucaoEfetiva;

    // false = empréstimo ativo; true = devolvido
    @Column(nullable = false)
    private boolean devolvido = false;

    public Emprestimo() {}

    public Emprestimo(Livro livro, String nomePessoa, String telefone, LocalDate dataDevolucaoPrevista) {
        this.livro = livro;
        this.nomePessoa = nomePessoa;
        this.telefone = telefone;
        this.dataEmprestimo = LocalDate.now();
        this.dataDevolucaoPrevista = dataDevolucaoPrevista;
        this.devolvido = false;
    }

    public Long getId() { return id; }
    public Livro getLivro() { return livro; }
    public void setLivro(Livro livro) { this.livro = livro; }
    public String getNomePessoa() { return nomePessoa; }
    public void setNomePessoa(String nomePessoa) { this.nomePessoa = nomePessoa; }
    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }
    public LocalDate getDataEmprestimo() { return dataEmprestimo; }
    public void setDataEmprestimo(LocalDate dataEmprestimo) { this.dataEmprestimo = dataEmprestimo; }
    public LocalDate getDataDevolucaoPrevista() { return dataDevolucaoPrevista; }
    public void setDataDevolucaoPrevista(LocalDate dataDevolucaoPrevista) { this.dataDevolucaoPrevista = dataDevolucaoPrevista; }
    public LocalDate getDataDevolucaoEfetiva() { return dataDevolucaoEfetiva; }
    public void setDataDevolucaoEfetiva(LocalDate dataDevolucaoEfetiva) { this.dataDevolucaoEfetiva = dataDevolucaoEfetiva; }
    public boolean isDevolvido() { return devolvido; }
    public void setDevolvido(boolean devolvido) { this.devolvido = devolvido; }
}
