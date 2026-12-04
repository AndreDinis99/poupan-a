using Microsoft.EntityFrameworkCore;
using Poupanca.Api.Models;

namespace Poupanca.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Movimento> Movimentos => Set<Movimento>();
    public DbSet<Categoria> Categorias => Set<Categoria>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Categoria>(e =>
        {
            e.Property(c => c.Nome).HasMaxLength(100).IsRequired();
            e.HasIndex(c => new { c.Tipo, c.Nome }).IsUnique();
            e.HasData(
                new Categoria { Id = 1, Nome = "Alimentação", Tipo = TipoMovimento.Despesa },
                new Categoria { Id = 2, Nome = "Casa", Tipo = TipoMovimento.Despesa },
                new Categoria { Id = 3, Nome = "Transportes", Tipo = TipoMovimento.Despesa },
                new Categoria { Id = 4, Nome = "Saúde", Tipo = TipoMovimento.Despesa },
                new Categoria { Id = 5, Nome = "Lazer", Tipo = TipoMovimento.Despesa },
                new Categoria { Id = 6, Nome = "Educação", Tipo = TipoMovimento.Despesa },
                new Categoria { Id = 7, Nome = "Contas e Serviços", Tipo = TipoMovimento.Despesa },
                new Categoria { Id = 8, Nome = "Outros", Tipo = TipoMovimento.Despesa },
                new Categoria { Id = 101, Nome = "Salário", Tipo = TipoMovimento.Receita },
                new Categoria { Id = 102, Nome = "Prémios", Tipo = TipoMovimento.Receita },
                new Categoria { Id = 103, Nome = "Reembolsos", Tipo = TipoMovimento.Receita },
                new Categoria { Id = 104, Nome = "Investimentos", Tipo = TipoMovimento.Receita },
                new Categoria { Id = 105, Nome = "Outros", Tipo = TipoMovimento.Receita }
            );
        });

        modelBuilder.Entity<Movimento>(e =>
        {
            e.Property(m => m.Descricao).HasMaxLength(500).IsRequired();
            // SQLite não tem tipo decimal nativo: guardado como TEXT para não perder precisão.
            e.Property(m => m.Valor).HasConversion<string>();
            e.HasIndex(m => m.Data);
            e.HasOne(m => m.Categoria)
             .WithMany(c => c.Movimentos)
             .HasForeignKey(m => m.CategoriaId)
             .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
