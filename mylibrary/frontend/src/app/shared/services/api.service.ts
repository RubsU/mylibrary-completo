import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Categoria, Livro, EmprestimoDTO, EmprestimoRequest, DashboardDTO, StatusLivro } from '../models';

const API = 'http://localhost:8080/api';

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  constructor(private http: HttpClient) {}
  listar(): Observable<Categoria[]> { return this.http.get<Categoria[]>(`${API}/categorias`); }
  criar(c: Categoria): Observable<Categoria> { return this.http.post<Categoria>(`${API}/categorias`, c); }
  excluir(id: number): Observable<void> { return this.http.delete<void>(`${API}/categorias/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class LivroService {
  constructor(private http: HttpClient) {}

  listar(categoriaId?: number, status?: StatusLivro, busca?: string): Observable<Livro[]> {
    let params = new HttpParams();
    if (categoriaId) params = params.set('categoriaId', categoriaId);
    if (status) params = params.set('status', status);
    if (busca) params = params.set('busca', busca);
    return this.http.get<Livro[]>(`${API}/livros`, { params });
  }

  buscarPorId(id: number): Observable<Livro> { return this.http.get<Livro>(`${API}/livros/${id}`); }
  criar(l: Livro): Observable<Livro> { return this.http.post<Livro>(`${API}/livros`, l); }
  excluir(id: number): Observable<void> { return this.http.delete<void>(`${API}/livros/${id}`); }
  historico(id: number): Observable<EmprestimoDTO[]> { return this.http.get<EmprestimoDTO[]>(`${API}/livros/${id}/emprestimos`); }
}

@Injectable({ providedIn: 'root' })
export class EmprestimoService {
  constructor(private http: HttpClient) {}
  listarTodos(): Observable<EmprestimoDTO[]> { return this.http.get<EmprestimoDTO[]>(`${API}/emprestimos`); }
  listarAtivos(): Observable<EmprestimoDTO[]> { return this.http.get<EmprestimoDTO[]>(`${API}/emprestimos/ativos`); }
  listarAtrasados(): Observable<EmprestimoDTO[]> { return this.http.get<EmprestimoDTO[]>(`${API}/emprestimos/atrasados`); }
  emprestar(req: EmprestimoRequest): Observable<EmprestimoDTO> { return this.http.post<EmprestimoDTO>(`${API}/emprestimos/emprestar`, req); }
  devolver(id: number): Observable<EmprestimoDTO> { return this.http.post<EmprestimoDTO>(`${API}/emprestimos/${id}/devolver`, {}); }
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private http: HttpClient) {}
  get(): Observable<DashboardDTO> { return this.http.get<DashboardDTO>(`${API}/dashboard`); }
}
