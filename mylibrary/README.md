# MyLibrary 📚

Sistema fullstack de gerenciamento de biblioteca pessoal.

**Stack:** Spring Boot 3 + Java 17 (backend) · Angular 17 (frontend) · H2 (banco em memória)

---

## Requisitos Funcionais Implementados

| RF | Descrição | Status |
|----|-----------|--------|
| RF01 | CRUD de Categorias com validações RN01/RN02 | ✅ |
| RF02 | CRUD de Livros com status automático | ✅ |
| RF03 | Sistema de Empréstimos (emprestar/devolver) | ✅ |
| RF04 | Filtros: categoria, status, busca por texto | ✅ |
| RF05 | Dashboard com estatísticas e últimos empréstimos | ✅ |
| RF06 | Relatório de empréstimos atrasados com dias de atraso | ✅ |

## Regras de Negócio

- **RN01** Nome de categoria único
- **RN02** Não excluir categoria com livros
- **RN03** Status inicial do livro: DISPONIVEL
- **RN04** Só excluir livro DISPONIVEL
- **RN05/06** Emprestar/devolver muda status automaticamente
- **RN07** Não emprestar livro já emprestado
- **RN08** Atrasado = dataDevolucaoPrevista < hoje AND efetiva = null

## API REST (13 endpoints)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | /api/categorias | Listar categorias |
| POST | /api/categorias | Criar categoria |
| DELETE | /api/categorias/{id} | Excluir categoria |
| GET | /api/livros | Listar (filtros: categoriaId, status, busca) |
| GET | /api/livros/{id} | Buscar livro |
| GET | /api/livros/{id}/emprestimos | Histórico do livro |
| POST | /api/livros | Cadastrar livro |
| DELETE | /api/livros/{id} | Excluir livro |
| GET | /api/emprestimos | Todos os empréstimos |
| GET | /api/emprestimos/ativos | Empréstimos ativos |
| GET | /api/emprestimos/atrasados | Empréstimos atrasados |
| POST | /api/emprestimos/emprestar | Registrar empréstimo |
| POST | /api/emprestimos/{id}/devolver | Devolver livro |
| GET | /api/dashboard | Estatísticas gerais |

## Como Rodar

### Backend
```bash
cd backend
./mvnw spring-boot:run
# API: http://localhost:8080
# H2 Console: http://localhost:8080/h2-console
```

### Frontend
```bash
cd frontend
npm install
ng serve
# App: http://localhost:4200
```

O banco H2 é populado automaticamente com dados de exemplo ao subir o backend.

---
*Prof. Esp. Jonatas Edward Dias de Oliveira — Faculdade SENAI*
