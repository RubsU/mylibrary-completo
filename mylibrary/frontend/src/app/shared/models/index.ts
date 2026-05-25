// models/index.ts
export interface Categoria {
  id?: number;
  nome: string;
  descricao?: string;
  quantidadeLivros?: number;
}

export type StatusLivro = 'DISPONIVEL' | 'EMPRESTADO';

export interface Livro {
  id?: number;
  titulo: string;
  autor: string;
  isbn?: string;
  ano?: string;
  categoria: Categoria;
  status?: StatusLivro;
}

export interface EmprestimoDTO {
  id: number;
  livroId: number;
  livroTitulo: string;
  livroAutor: string;
  nomePessoa: string;
  telefone?: string;
  dataEmprestimo: string;
  dataDevolucaoPrevista?: string;
  dataDevolucaoEfetiva?: string;
  devolvido: boolean;
  diasAtraso: number;
}

export interface EmprestimoRequest {
  livroId: number;
  nomePessoa: string;
  telefone?: string;
  dataDevolucaoPrevista?: string;
}

export interface DashboardDTO {
  totalLivros: number;
  livrosDisponiveis: number;
  livrosEmprestados: number;
  emprestimosAtivos: number;
  ultimosEmprestimos: EmprestimoDTO[];
}
