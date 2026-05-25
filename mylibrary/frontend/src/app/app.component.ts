import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { CategoriaService, LivroService, EmprestimoService, DashboardService } from './shared/services/api.service';
import { Categoria, Livro, EmprestimoDTO, DashboardDTO, StatusLivro } from './shared/models';

type Page = 'dashboard' | 'livros' | 'categorias' | 'emprestimos' | 'atrasados';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, HttpClientModule],
  providers: [CategoriaService, LivroService, EmprestimoService, DashboardService],
  template: `
  <div class="app">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="logo">
        <span class="logo-icon">📚</span>
        <div>
          <div class="logo-title">MyLibrary</div>
          <div class="logo-sub">Biblioteca Pessoal</div>
        </div>
      </div>

      <nav>
        <button class="nav-item" [class.active]="page==='dashboard'" (click)="goTo('dashboard')">
          <span class="nav-icon">◈</span> Dashboard
        </button>
        <button class="nav-item" [class.active]="page==='livros'" (click)="goTo('livros')">
          <span class="nav-icon">◉</span> Livros
        </button>
        <button class="nav-item" [class.active]="page==='categorias'" (click)="goTo('categorias')">
          <span class="nav-icon">◫</span> Categorias
        </button>
        <button class="nav-item" [class.active]="page==='emprestimos'" (click)="goTo('emprestimos')">
          <span class="nav-icon">◐</span> Empréstimos
        </button>
        <button class="nav-item atrasados-nav" [class.active]="page==='atrasados'" (click)="goTo('atrasados')">
          <span class="nav-icon">⚠</span> Atrasados
          <span class="badge" *ngIf="atrasadosCount > 0">{{atrasadosCount}}</span>
        </button>
      </nav>
    </aside>

    <!-- Main -->
    <main class="main">

      <!-- ═══ DASHBOARD ═══ -->
      <div *ngIf="page==='dashboard'" class="page-content">
        <div class="page-header">
          <h1>Dashboard</h1>
          <span class="page-desc">Visão geral do seu acervo</span>
        </div>

        <div class="stats-grid" *ngIf="dashboard">
          <div class="stat-card">
            <div class="stat-icon books">📖</div>
            <div class="stat-value">{{dashboard.totalLivros}}</div>
            <div class="stat-label">Total de Livros</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon available">✓</div>
            <div class="stat-value green">{{dashboard.livrosDisponiveis}}</div>
            <div class="stat-label">Disponíveis</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon lent">↗</div>
            <div class="stat-value amber">{{dashboard.livrosEmprestados}}</div>
            <div class="stat-label">Emprestados</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon active">◉</div>
            <div class="stat-value blue">{{dashboard.emprestimosAtivos}}</div>
            <div class="stat-label">Empréstimos Ativos</div>
          </div>
        </div>

        <div class="section-block" *ngIf="dashboard?.ultimosEmprestimos?.length">
          <h2 class="section-title">Últimos Empréstimos</h2>
          <div class="emp-list">
            <div class="emp-row" *ngFor="let e of dashboard!.ultimosEmprestimos">
              <div class="emp-book">
                <div class="emp-title">{{e.livroTitulo}}</div>
                <div class="emp-author">{{e.livroAutor}}</div>
              </div>
              <div class="emp-person">
                <div class="emp-name">{{e.nomePessoa}}</div>
                <div class="emp-phone">{{e.telefone}}</div>
              </div>
              <div class="emp-date">{{e.dataEmprestimo | date:'dd/MM/yyyy'}}</div>
              <div class="emp-status" [class.devolvido]="e.devolvido" [class.ativo]="!e.devolvido">
                {{e.devolvido ? 'Devolvido' : 'Ativo'}}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ═══ LIVROS ═══ -->
      <div *ngIf="page==='livros'" class="page-content">
        <div class="page-header">
          <h1>Livros</h1>
          <button class="btn-primary" (click)="showLivroForm=true; resetLivroForm()">+ Novo Livro</button>
        </div>

        <!-- Filtros -->
        <div class="filters">
          <input class="filter-input" [(ngModel)]="filtroBusca" (input)="filtrarLivros()"
                 placeholder="Buscar por título ou autor..." />
          <select class="filter-select" [(ngModel)]="filtroCategoria" (change)="filtrarLivros()">
            <option value="">Todas as categorias</option>
            <option *ngFor="let c of categorias" [value]="c.id">{{c.nome}}</option>
          </select>
          <select class="filter-select" [(ngModel)]="filtroStatus" (change)="filtrarLivros()">
            <option value="">Todos os status</option>
            <option value="DISPONIVEL">Disponível</option>
            <option value="EMPRESTADO">Emprestado</option>
          </select>
          <button class="btn-ghost" (click)="limparFiltros()">Limpar</button>
        </div>

        <div class="erro-msg" *ngIf="erroLivros">{{erroLivros}}</div>

        <div class="livros-grid">
          <div class="livro-card" *ngFor="let l of livros">
            <div class="livro-header">
              <span class="livro-status" [class.disponivel]="l.status==='DISPONIVEL'" [class.emprestado]="l.status==='EMPRESTADO'">
                {{l.status === 'DISPONIVEL' ? '● Disponível' : '● Emprestado'}}
              </span>
              <span class="livro-cat">{{l.categoria.nome}}</span>
            </div>
            <div class="livro-titulo">{{l.titulo}}</div>
            <div class="livro-autor">{{l.autor}}</div>
            <div class="livro-meta" *ngIf="l.isbn || l.ano">
              <span *ngIf="l.ano">{{l.ano}}</span>
              <span *ngIf="l.isbn" class="isbn">ISBN {{l.isbn}}</span>
            </div>
            <div class="livro-actions">
              <button class="btn-sm btn-emprestar"
                      *ngIf="l.status==='DISPONIVEL'"
                      (click)="abrirEmprestimoForm(l)">Emprestar</button>
              <button class="btn-sm btn-delete"
                      [disabled]="l.status==='EMPRESTADO'"
                      [title]="l.status==='EMPRESTADO' ? 'Devolva antes de excluir' : 'Excluir'"
                      (click)="excluirLivro(l)">✕</button>
            </div>
          </div>
          <div class="empty-state" *ngIf="livros.length===0">
            <div class="empty-icon">📭</div>
            <div>Nenhum livro encontrado</div>
          </div>
        </div>

        <!-- Modal Novo Livro -->
        <div class="modal-overlay" *ngIf="showLivroForm" (click)="showLivroForm=false">
          <div class="modal" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2>Novo Livro</h2>
              <button class="modal-close" (click)="showLivroForm=false">✕</button>
            </div>
            <form [formGroup]="livroForm" (ngSubmit)="salvarLivro()" class="modal-form">
              <div class="form-row">
                <div class="form-group">
                  <label>Título *</label>
                  <input formControlName="titulo" placeholder="Título do livro" />
                  <span class="field-err" *ngIf="livroForm.get('titulo')?.invalid && livroForm.get('titulo')?.touched">Obrigatório</span>
                </div>
                <div class="form-group">
                  <label>Autor *</label>
                  <input formControlName="autor" placeholder="Nome do autor" />
                  <span class="field-err" *ngIf="livroForm.get('autor')?.invalid && livroForm.get('autor')?.touched">Obrigatório</span>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>ISBN</label>
                  <input formControlName="isbn" placeholder="978-..." />
                </div>
                <div class="form-group">
                  <label>Ano</label>
                  <input formControlName="ano" placeholder="2024" maxlength="4" />
                </div>
              </div>
              <div class="form-group">
                <label>Categoria *</label>
                <select formControlName="categoriaId">
                  <option value="">Selecione...</option>
                  <option *ngFor="let c of categorias" [value]="c.id">{{c.nome}}</option>
                </select>
                <span class="field-err" *ngIf="livroForm.get('categoriaId')?.invalid && livroForm.get('categoriaId')?.touched">Obrigatório</span>
              </div>
              <div class="erro-msg" *ngIf="erroLivroForm">{{erroLivroForm}}</div>
              <div class="modal-footer">
                <button type="button" class="btn-ghost" (click)="showLivroForm=false">Cancelar</button>
                <button type="submit" class="btn-primary" [disabled]="livroForm.invalid">Salvar</button>
              </div>
            </form>
          </div>
        </div>

        <!-- Modal Emprestar (a partir de Livros) -->
        <div class="modal-overlay" *ngIf="showEmprestimoForm && livroSelecionado" (click)="showEmprestimoForm=false">
          <div class="modal" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2>Emprestar Livro</h2>
              <button class="modal-close" (click)="showEmprestimoForm=false">✕</button>
            </div>
            <div class="livro-destaque">
              <div class="livro-destaque-titulo">{{livroSelecionado.titulo}}</div>
              <div class="livro-destaque-autor">{{livroSelecionado.autor}}</div>
            </div>
            <form [formGroup]="empForm" (ngSubmit)="confirmarEmprestimo()" class="modal-form">
              <div class="form-row">
                <div class="form-group">
                  <label>Nome da Pessoa *</label>
                  <input formControlName="nomePessoa" placeholder="Quem vai pegar emprestado?" />
                  <span class="field-err" *ngIf="empForm.get('nomePessoa')?.invalid && empForm.get('nomePessoa')?.touched">Obrigatório</span>
                </div>
                <div class="form-group">
                  <label>Telefone</label>
                  <input formControlName="telefone" placeholder="(62) 99999-0000" />
                </div>
              </div>
              <div class="form-group">
                <label>Data de Devolução Prevista</label>
                <input type="date" formControlName="dataDevolucaoPrevista" />
              </div>
              <div class="erro-msg" *ngIf="erroEmpForm">{{erroEmpForm}}</div>
              <div class="modal-footer">
                <button type="button" class="btn-ghost" (click)="showEmprestimoForm=false">Cancelar</button>
                <button type="submit" class="btn-primary" [disabled]="empForm.invalid">Confirmar Empréstimo</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- ═══ CATEGORIAS ═══ -->
      <div *ngIf="page==='categorias'" class="page-content">
        <div class="page-header">
          <h1>Categorias</h1>
          <button class="btn-primary" (click)="showCatForm=!showCatForm">+ Nova Categoria</button>
        </div>

        <div class="cat-form-inline" *ngIf="showCatForm">
          <form [formGroup]="catForm" (ngSubmit)="salvarCategoria()" class="inline-form">
            <input formControlName="nome" placeholder="Nome da categoria *" class="form-input" />
            <input formControlName="descricao" placeholder="Descrição (opcional)" class="form-input" />
            <button type="submit" class="btn-primary" [disabled]="catForm.invalid">Salvar</button>
            <button type="button" class="btn-ghost" (click)="showCatForm=false">Cancelar</button>
          </form>
          <div class="erro-msg" *ngIf="erroCat">{{erroCat}}</div>
        </div>

        <div class="cat-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nome</th>
                <th>Descrição</th>
                <th>Livros</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let c of categorias">
                <td class="muted">{{c.id}}</td>
                <td><strong>{{c.nome}}</strong></td>
                <td class="muted">{{c.descricao || '—'}}</td>
                <td>
                  <span class="livros-count" [class.has-books]="(c.quantidadeLivros||0) > 0">
                    {{c.quantidadeLivros || 0}}
                  </span>
                </td>
                <td>
                  <button class="btn-sm btn-delete"
                          [disabled]="(c.quantidadeLivros||0) > 0"
                          [title]="(c.quantidadeLivros||0) > 0 ? 'Possui livros — não pode excluir' : 'Excluir'"
                          (click)="excluirCategoria(c)">✕ Excluir</button>
                </td>
              </tr>
              <tr *ngIf="categorias.length===0">
                <td colspan="5" class="empty-row">Nenhuma categoria cadastrada</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="erro-msg" *ngIf="erroCatTabela">{{erroCatTabela}}</div>
      </div>

      <!-- ═══ EMPRÉSTIMOS ═══ -->
      <div *ngIf="page==='emprestimos'" class="page-content">
        <div class="page-header">
          <h1>Empréstimos Ativos</h1>
          <button class="btn-primary" (click)="goTo('livros')">+ Novo (via Livros)</button>
        </div>

        <div class="emp-table-wrap">
          <table class="data-table" *ngIf="emprestimos.length > 0">
            <thead>
              <tr>
                <th>Livro</th>
                <th>Autor</th>
                <th>Pessoa</th>
                <th>Telefone</th>
                <th>Emprestado em</th>
                <th>Devolução Prevista</th>
                <th>Situação</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let e of emprestimos" [class.linha-atrasada]="e.diasAtraso > 0">
                <td><strong>{{e.livroTitulo}}</strong></td>
                <td class="muted">{{e.livroAutor}}</td>
                <td>{{e.nomePessoa}}</td>
                <td class="muted">{{e.telefone || '—'}}</td>
                <td>{{e.dataEmprestimo | date:'dd/MM/yyyy'}}</td>
                <td>
                  <span [class.data-vencida]="e.diasAtraso > 0">
                    {{e.dataDevolucaoPrevista ? (e.dataDevolucaoPrevista | date:'dd/MM/yyyy') : '—'}}
                  </span>
                </td>
                <td>
                  <span class="badge-status atrasado" *ngIf="e.diasAtraso > 0">
                    ⚠ {{e.diasAtraso}}d atraso
                  </span>
                  <span class="badge-status ok" *ngIf="e.diasAtraso === 0">Em dia</span>
                </td>
                <td>
                  <button class="btn-sm btn-devolver" (click)="devolver(e)">↩ Devolver</button>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="empty-state" *ngIf="emprestimos.length===0">
            <div class="empty-icon">🎉</div>
            <div>Nenhum empréstimo ativo</div>
          </div>
        </div>
        <div class="erro-msg" *ngIf="erroEmp">{{erroEmp}}</div>
      </div>

      <!-- ═══ ATRASADOS ═══ -->
      <div *ngIf="page==='atrasados'" class="page-content">
        <div class="page-header">
          <h1>Empréstimos Atrasados</h1>
          <span class="page-desc danger" *ngIf="atrasados.length > 0">
            {{atrasados.length}} empréstimo(s) vencido(s)
          </span>
        </div>

        <table class="data-table" *ngIf="atrasados.length > 0">
          <thead>
            <tr>
              <th>Livro</th>
              <th>Pessoa</th>
              <th>Telefone</th>
              <th>Devolver até</th>
              <th>Dias em Atraso</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let e of atrasados">
              <td>
                <strong>{{e.livroTitulo}}</strong>
                <div class="muted small">{{e.livroAutor}}</div>
              </td>
              <td>{{e.nomePessoa}}</td>
              <td class="muted">{{e.telefone || '—'}}</td>
              <td class="data-vencida">{{e.dataDevolucaoPrevista | date:'dd/MM/yyyy'}}</td>
              <td>
                <span class="dias-atraso">{{e.diasAtraso}} dias</span>
              </td>
              <td>
                <button class="btn-sm btn-devolver" (click)="devolverAtrasado(e)">↩ Devolver</button>
              </td>
            </tr>
          </tbody>
        </table>

        <div class="empty-state verde" *ngIf="atrasados.length===0">
          <div class="empty-icon">✅</div>
          <div>Nenhum empréstimo atrasado! Tudo em dia.</div>
        </div>
      </div>

    </main>
  </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500;600&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :host {
      --bg: #0f1117;
      --surface: #181c27;
      --surface2: #1e2333;
      --border: #2a3045;
      --text: #e8eaf0;
      --muted: #7a8299;
      --green: #4ade80;
      --amber: #fbbf24;
      --red: #f87171;
      --blue: #60a5fa;
      --accent: #7c6af7;
      --accent2: #a78bfa;
      font-family: 'DM Sans', sans-serif;
      color: var(--text);
    }

    .app {
      display: flex;
      min-height: 100vh;
      background: var(--bg);
    }

    /* SIDEBAR */
    .sidebar {
      width: 230px;
      flex-shrink: 0;
      background: var(--surface);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      padding: 28px 16px;
      position: sticky;
      top: 0;
      height: 100vh;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 8px 28px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 24px;
    }
    .logo-icon { font-size: 28px; }
    .logo-title { font-family: 'DM Serif Display', serif; font-size: 18px; color: var(--text); }
    .logo-sub { font-size: 11px; color: var(--muted); letter-spacing: 0.5px; }

    nav { display: flex; flex-direction: column; gap: 4px; }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 8px;
      border: none;
      background: transparent;
      color: var(--muted);
      font-size: 14px;
      font-family: 'DM Sans', sans-serif;
      cursor: pointer;
      text-align: left;
      transition: all 0.15s;
      position: relative;
    }
    .nav-item:hover { background: var(--surface2); color: var(--text); }
    .nav-item.active { background: rgba(124,106,247,0.15); color: var(--accent2); }
    .nav-icon { font-size: 16px; width: 18px; text-align: center; }
    .atrasados-nav.active { color: var(--red); background: rgba(248,113,113,0.1); }
    .badge {
      margin-left: auto;
      background: var(--red);
      color: white;
      font-size: 11px;
      font-weight: 600;
      padding: 2px 7px;
      border-radius: 20px;
      min-width: 20px;
      text-align: center;
    }

    /* MAIN */
    .main { flex: 1; overflow-y: auto; }
    .page-content { padding: 36px 40px; max-width: 1100px; }

    .page-header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      margin-bottom: 32px;
      gap: 16px;
    }
    .page-header h1 {
      font-family: 'DM Serif Display', serif;
      font-size: 32px;
      color: var(--text);
      font-weight: 400;
    }
    .page-desc { color: var(--muted); font-size: 14px; }
    .page-desc.danger { color: var(--red); font-weight: 500; }

    /* STATS */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 36px;
    }
    .stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .stat-icon { font-size: 22px; margin-bottom: 4px; }
    .stat-value { font-family: 'DM Serif Display', serif; font-size: 38px; color: var(--text); }
    .stat-value.green { color: var(--green); }
    .stat-value.amber { color: var(--amber); }
    .stat-value.blue { color: var(--blue); }
    .stat-label { font-size: 13px; color: var(--muted); }

    /* EMP LIST (dashboard) */
    .section-block { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; }
    .section-title { font-size: 15px; font-weight: 600; padding: 18px 24px; border-bottom: 1px solid var(--border); }
    .emp-list { display: flex; flex-direction: column; }
    .emp-row {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 14px 24px;
      border-bottom: 1px solid var(--border);
      font-size: 14px;
    }
    .emp-row:last-child { border-bottom: none; }
    .emp-book { flex: 2; }
    .emp-title { font-weight: 500; }
    .emp-author { color: var(--muted); font-size: 12px; }
    .emp-person { flex: 2; }
    .emp-name { font-weight: 500; }
    .emp-phone { color: var(--muted); font-size: 12px; }
    .emp-date { flex: 1; color: var(--muted); }
    .emp-status { padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 500; }
    .emp-status.devolvido { background: rgba(74,222,128,0.12); color: var(--green); }
    .emp-status.ativo { background: rgba(251,191,36,0.12); color: var(--amber); }

    /* FILTERS */
    .filters {
      display: flex;
      gap: 10px;
      margin-bottom: 24px;
      flex-wrap: wrap;
    }
    .filter-input {
      flex: 1;
      min-width: 220px;
      padding: 10px 14px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--text);
      font-family: 'DM Sans', sans-serif;
      font-size: 14px;
      outline: none;
      transition: border-color 0.15s;
    }
    .filter-input:focus { border-color: var(--accent); }
    .filter-select {
      padding: 10px 14px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--text);
      font-family: 'DM Sans', sans-serif;
      font-size: 14px;
      cursor: pointer;
      outline: none;
    }

    /* LIVROS GRID */
    .livros-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 16px;
    }
    .livro-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: border-color 0.2s, transform 0.2s;
    }
    .livro-card:hover { border-color: var(--accent); transform: translateY(-2px); }
    .livro-header { display: flex; justify-content: space-between; align-items: center; }
    .livro-status { font-size: 11px; font-weight: 600; }
    .livro-status.disponivel { color: var(--green); }
    .livro-status.emprestado { color: var(--amber); }
    .livro-cat { font-size: 11px; color: var(--muted); background: var(--surface2); padding: 2px 8px; border-radius: 20px; }
    .livro-titulo { font-size: 16px; font-weight: 600; color: var(--text); line-height: 1.3; margin-top: 4px; }
    .livro-autor { font-size: 13px; color: var(--muted); }
    .livro-meta { display: flex; gap: 10px; font-size: 12px; color: var(--muted); margin-top: 2px; }
    .isbn { font-family: monospace; }
    .livro-actions { display: flex; gap: 8px; margin-top: 8px; }

    /* BUTTONS */
    .btn-primary {
      padding: 10px 20px;
      background: var(--accent);
      color: white;
      border: none;
      border-radius: 8px;
      font-family: 'DM Sans', sans-serif;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.15s;
      white-space: nowrap;
    }
    .btn-primary:hover { background: var(--accent2); }
    .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }

    .btn-ghost {
      padding: 10px 16px;
      background: transparent;
      color: var(--muted);
      border: 1px solid var(--border);
      border-radius: 8px;
      font-family: 'DM Sans', sans-serif;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .btn-ghost:hover { color: var(--text); border-color: var(--muted); }

    .btn-sm {
      padding: 6px 12px;
      border: none;
      border-radius: 6px;
      font-size: 12px;
      font-family: 'DM Sans', sans-serif;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s;
    }
    .btn-sm:disabled { opacity: 0.3; cursor: not-allowed; }
    .btn-emprestar { background: rgba(124,106,247,0.2); color: var(--accent2); }
    .btn-emprestar:hover { background: rgba(124,106,247,0.4); }
    .btn-devolver { background: rgba(96,165,250,0.15); color: var(--blue); }
    .btn-devolver:hover { background: rgba(96,165,250,0.3); }
    .btn-delete { background: rgba(248,113,113,0.1); color: var(--red); }
    .btn-delete:hover:not(:disabled) { background: rgba(248,113,113,0.25); }

    /* MODAL */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 100;
      padding: 20px;
    }
    .modal {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      width: 100%;
      max-width: 520px;
      overflow: hidden;
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid var(--border);
    }
    .modal-header h2 { font-family: 'DM Serif Display', serif; font-size: 22px; font-weight: 400; }
    .modal-close { background: none; border: none; color: var(--muted); font-size: 18px; cursor: pointer; }
    .modal-form { padding: 24px; display: flex; flex-direction: column; gap: 16px; }
    .modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding-top: 8px; }

    .livro-destaque {
      margin: 0 24px;
      padding: 14px 18px;
      background: rgba(124,106,247,0.08);
      border: 1px solid rgba(124,106,247,0.2);
      border-radius: 10px;
    }
    .livro-destaque-titulo { font-weight: 600; font-size: 15px; }
    .livro-destaque-autor { color: var(--muted); font-size: 13px; margin-top: 2px; }

    /* FORMS */
    .form-row { display: flex; gap: 14px; }
    .form-group { display: flex; flex-direction: column; gap: 6px; flex: 1; }
    .form-group label { font-size: 13px; color: var(--muted); font-weight: 500; }
    .form-group input, .form-group select {
      padding: 10px 12px;
      background: var(--surface2);
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--text);
      font-family: 'DM Sans', sans-serif;
      font-size: 14px;
      outline: none;
      transition: border-color 0.15s;
    }
    .form-group input:focus, .form-group select:focus { border-color: var(--accent); }
    .field-err { font-size: 11px; color: var(--red); }

    /* INLINE FORM (categorias) */
    .cat-form-inline {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px 24px;
      margin-bottom: 20px;
    }
    .inline-form { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
    .form-input {
      flex: 1;
      min-width: 180px;
      padding: 10px 14px;
      background: var(--surface2);
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--text);
      font-family: 'DM Sans', sans-serif;
      font-size: 14px;
      outline: none;
    }
    .form-input:focus { border-color: var(--accent); }

    /* TABLE */
    .cat-table-wrap, .emp-table-wrap { overflow-x: auto; }
    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }
    .data-table th {
      text-align: left;
      padding: 12px 16px;
      background: var(--surface);
      color: var(--muted);
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      border-bottom: 1px solid var(--border);
      white-space: nowrap;
    }
    .data-table td {
      padding: 14px 16px;
      border-bottom: 1px solid var(--border);
      vertical-align: middle;
    }
    .data-table tbody tr { transition: background 0.1s; }
    .data-table tbody tr:hover { background: var(--surface2); }
    .data-table tbody tr.linha-atrasada { background: rgba(248,113,113,0.05); }
    .muted { color: var(--muted); }
    .small { font-size: 12px; }
    .empty-row { text-align: center; color: var(--muted); padding: 32px !important; }

    .livros-count {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      background: var(--surface2);
      color: var(--muted);
    }
    .livros-count.has-books { background: rgba(96,165,250,0.12); color: var(--blue); }

    /* STATUS BADGES */
    .badge-status {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
    }
    .badge-status.atrasado { background: rgba(248,113,113,0.15); color: var(--red); }
    .badge-status.ok { background: rgba(74,222,128,0.1); color: var(--green); }

    .data-vencida { color: var(--red); font-weight: 500; }
    .dias-atraso {
      font-size: 18px;
      font-weight: 700;
      color: var(--red);
      font-family: 'DM Serif Display', serif;
    }

    /* EMPTY */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 60px 20px;
      color: var(--muted);
      font-size: 15px;
      grid-column: 1/-1;
    }
    .empty-state.verde { color: var(--green); }
    .empty-icon { font-size: 40px; }

    /* ERROR */
    .erro-msg {
      background: rgba(248,113,113,0.1);
      border: 1px solid rgba(248,113,113,0.3);
      color: var(--red);
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 13px;
      margin-bottom: 8px;
    }
  `]
})
export class AppComponent implements OnInit {
  page: Page = 'dashboard';

  // Data
  dashboard: DashboardDTO | null = null;
  categorias: Categoria[] = [];
  livros: Livro[] = [];
  emprestimos: EmprestimoDTO[] = [];
  atrasados: EmprestimoDTO[] = [];
  atrasadosCount = 0;

  // Filters
  filtroBusca = '';
  filtroCategoria: number | '' = '';
  filtroStatus: StatusLivro | '' = '';

  // UI state
  showLivroForm = false;
  showCatForm = false;
  showEmprestimoForm = false;
  livroSelecionado: Livro | null = null;

  // Errors
  erroLivros = '';
  erroLivroForm = '';
  erroCat = '';
  erroCatTabela = '';
  erroEmp = '';
  erroEmpForm = '';

  // Forms
  livroForm!: FormGroup;
  catForm!: FormGroup;
  empForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private catSvc: CategoriaService,
    private livroSvc: LivroService,
    private empSvc: EmprestimoService,
    private dashSvc: DashboardService
  ) {}

  ngOnInit() {
    this.livroForm = this.fb.group({
      titulo: ['', Validators.required],
      autor: ['', Validators.required],
      isbn: [''],
      ano: [''],
      categoriaId: ['', Validators.required]
    });
    this.catForm = this.fb.group({
      nome: ['', [Validators.required, Validators.minLength(2)]],
      descricao: ['']
    });
    this.empForm = this.fb.group({
      nomePessoa: ['', Validators.required],
      telefone: [''],
      dataDevolucaoPrevista: ['']
    });

    this.carregarTudo();
  }

  carregarTudo() {
    this.dashSvc.get().subscribe(d => this.dashboard = d);
    this.catSvc.listar().subscribe(c => this.categorias = c);
    this.filtrarLivros();
    this.empSvc.listarAtivos().subscribe(e => this.emprestimos = e);
    this.empSvc.listarAtrasados().subscribe(a => {
      this.atrasados = a;
      this.atrasadosCount = a.length;
    });
  }

  goTo(p: Page) {
    this.page = p;
    if (p === 'livros') this.filtrarLivros();
    if (p === 'emprestimos') this.empSvc.listarAtivos().subscribe(e => this.emprestimos = e);
    if (p === 'atrasados') this.empSvc.listarAtrasados().subscribe(a => this.atrasados = a);
    if (p === 'dashboard') this.dashSvc.get().subscribe(d => this.dashboard = d);
    if (p === 'categorias') this.catSvc.listar().subscribe(c => this.categorias = c);
  }

  filtrarLivros() {
    this.erroLivros = '';
    const catId = this.filtroCategoria ? Number(this.filtroCategoria) : undefined;
    const status = this.filtroStatus as StatusLivro | undefined || undefined;
    const busca = this.filtroBusca.trim() || undefined;
    this.livroSvc.listar(catId, status, busca).subscribe({
      next: l => this.livros = l,
      error: () => this.erroLivros = 'Erro ao carregar livros'
    });
  }

  limparFiltros() {
    this.filtroBusca = '';
    this.filtroCategoria = '';
    this.filtroStatus = '';
    this.filtrarLivros();
  }

  resetLivroForm() {
    this.livroForm.reset();
    this.erroLivroForm = '';
  }

  salvarLivro() {
    this.erroLivroForm = '';
    const v = this.livroForm.value;
    const livro: Livro = {
      titulo: v.titulo,
      autor: v.autor,
      isbn: v.isbn || undefined,
      ano: v.ano || undefined,
      categoria: { id: Number(v.categoriaId), nome: '' }
    };
    this.livroSvc.criar(livro).subscribe({
      next: () => {
        this.showLivroForm = false;
        this.filtrarLivros();
        this.dashSvc.get().subscribe(d => this.dashboard = d);
      },
      error: err => this.erroLivroForm = err.error?.erro || 'Erro ao salvar livro'
    });
  }

  excluirLivro(l: Livro) {
    if (!confirm(`Excluir "${l.titulo}"?`)) return;
    this.livroSvc.excluir(l.id!).subscribe({
      next: () => { this.filtrarLivros(); this.dashSvc.get().subscribe(d => this.dashboard = d); },
      error: err => this.erroLivros = err.error?.erro || 'Erro ao excluir'
    });
  }

  salvarCategoria() {
    this.erroCat = '';
    const { nome, descricao } = this.catForm.value;
    this.catSvc.criar({ nome, descricao }).subscribe({
      next: () => {
        this.showCatForm = false;
        this.catForm.reset();
        this.catSvc.listar().subscribe(c => this.categorias = c);
      },
      error: err => this.erroCat = err.error?.erro || 'Erro ao salvar categoria'
    });
  }

  excluirCategoria(c: Categoria) {
    if (!confirm(`Excluir "${c.nome}"?`)) return;
    this.catSvc.excluir(c.id!).subscribe({
      next: () => this.catSvc.listar().subscribe(cats => this.categorias = cats),
      error: err => this.erroCatTabela = err.error?.erro || 'Erro ao excluir'
    });
  }

  abrirEmprestimoForm(l: Livro) {
    this.livroSelecionado = l;
    this.empForm.reset();
    this.erroEmpForm = '';
    this.showEmprestimoForm = true;
  }

  confirmarEmprestimo() {
    this.erroEmpForm = '';
    const v = this.empForm.value;
    this.empSvc.emprestar({
      livroId: this.livroSelecionado!.id!,
      nomePessoa: v.nomePessoa,
      telefone: v.telefone || undefined,
      dataDevolucaoPrevista: v.dataDevolucaoPrevista || undefined
    }).subscribe({
      next: () => {
        this.showEmprestimoForm = false;
        this.carregarTudo();
      },
      error: err => this.erroEmpForm = err.error?.erro || 'Erro ao registrar empréstimo'
    });
  }

  devolver(e: EmprestimoDTO) {
    if (!confirm(`Confirmar devolução de "${e.livroTitulo}"?`)) return;
    this.empSvc.devolver(e.id).subscribe({
      next: () => {
        this.empSvc.listarAtivos().subscribe(emp => this.emprestimos = emp);
        this.carregarTudo();
      },
      error: err => this.erroEmp = err.error?.erro || 'Erro ao devolver'
    });
  }

  devolverAtrasado(e: EmprestimoDTO) {
    if (!confirm(`Confirmar devolução de "${e.livroTitulo}"?`)) return;
    this.empSvc.devolver(e.id).subscribe({
      next: () => this.carregarTudo(),
      error: () => {}
    });
  }
}
