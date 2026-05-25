package com.mylibrary;

import com.mylibrary.enums.StatusLivro;
import com.mylibrary.model.Categoria;
import com.mylibrary.model.Emprestimo;
import com.mylibrary.model.Livro;
import com.mylibrary.repository.CategoriaRepository;
import com.mylibrary.repository.EmprestimoRepository;
import com.mylibrary.repository.LivroRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.time.LocalDate;

@Component
public class DataLoader implements CommandLineRunner {

    private final CategoriaRepository catRepo;
    private final LivroRepository livroRepo;
    private final EmprestimoRepository empRepo;

    public DataLoader(CategoriaRepository catRepo, LivroRepository livroRepo, EmprestimoRepository empRepo) {
        this.catRepo = catRepo;
        this.livroRepo = livroRepo;
        this.empRepo = empRepo;
    }

    @Override
    public void run(String... args) {
        // Categorias
        Categoria ficcao   = catRepo.save(new Categoria("Ficção Científica", "Exploração científica e futurista"));
        Categoria tecnico  = catRepo.save(new Categoria("Técnico", "Programação, engenharia e ciências exatas"));
        Categoria biografia= catRepo.save(new Categoria("Biografia", "Histórias de vida de pessoas reais"));
        Categoria romance  = catRepo.save(new Categoria("Romance", "Ficção literária e narrativas afetivas"));

        // Livros
        Livro l1 = livroRepo.save(livro("Clean Code", "Robert C. Martin", "9780132350884", "2008", tecnico));
        Livro l2 = livroRepo.save(livro("Duna", "Frank Herbert", "9780441013593", "1965", ficcao));
        Livro l3 = livroRepo.save(livro("Steve Jobs", "Walter Isaacson", "9781451648539", "2011", biografia));
        Livro l4 = livroRepo.save(livro("Design Patterns", "Gang of Four", "9780201633610", "1994", tecnico));
        Livro l5 = livroRepo.save(livro("O Alquimista", "Paulo Coelho", "9788535914849", "1988", romance));
        Livro l6 = livroRepo.save(livro("Neuromancer", "William Gibson", "9780441569595", "1984", ficcao));
        Livro l7 = livroRepo.save(livro("Elon Musk", "Walter Isaacson", "9781982181284", "2023", biografia));

        // Empréstimos — l2 e l4 emprestados
        l2.setStatus(StatusLivro.EMPRESTADO);
        livroRepo.save(l2);
        empRepo.save(new Emprestimo(l2, "Ana Paula", "(62) 99999-0001", LocalDate.now().plusDays(7)));

        l4.setStatus(StatusLivro.EMPRESTADO);
        livroRepo.save(l4);
        // l4 já atrasado (data prevista no passado)
        Emprestimo atrasado = new Emprestimo(l4, "Carlos Mendes", "(62) 98888-0002", LocalDate.now().minusDays(5));
        empRepo.save(atrasado);

        // Empréstimo devolvido (histórico)
        Emprestimo devolvido = new Emprestimo(l1, "Mariana Silva", "(62) 97777-0003", LocalDate.now().minusDays(10));
        devolvido.setDevolvido(true);
        devolvido.setDataDevolucaoEfetiva(LocalDate.now().minusDays(2));
        empRepo.save(devolvido);
    }

    private Livro livro(String titulo, String autor, String isbn, String ano, Categoria cat) {
        Livro l = new Livro();
        l.setTitulo(titulo);
        l.setAutor(autor);
        l.setIsbn(isbn);
        l.setAno(ano);
        l.setCategoria(cat);
        l.setStatus(StatusLivro.DISPONIVEL);
        return l;
    }
}
