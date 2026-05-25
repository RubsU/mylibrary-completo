package com.mylibrary.dto;

import java.util.List;

// RF05 - Dashboard com estatísticas
public class DashboardDTO {
    private long totalLivros;
    private long livrosDisponiveis;
    private long livrosEmprestados;
    private long emprestimosAtivos;
    private List<EmprestimoDTO> ultimosEmprestimos;

    public DashboardDTO(long totalLivros, long livrosDisponiveis, long livrosEmprestados,
                        long emprestimosAtivos, List<EmprestimoDTO> ultimosEmprestimos) {
        this.totalLivros = totalLivros;
        this.livrosDisponiveis = livrosDisponiveis;
        this.livrosEmprestados = livrosEmprestados;
        this.emprestimosAtivos = emprestimosAtivos;
        this.ultimosEmprestimos = ultimosEmprestimos;
    }

    public long getTotalLivros() { return totalLivros; }
    public long getLivrosDisponiveis() { return livrosDisponiveis; }
    public long getLivrosEmprestados() { return livrosEmprestados; }
    public long getEmprestimosAtivos() { return emprestimosAtivos; }
    public List<EmprestimoDTO> getUltimosEmprestimos() { return ultimosEmprestimos; }
}
