namespace Poupanca.Api.Models;

public class Movimento
{
    public int Id { get; set; }
    public TipoMovimento Tipo { get; set; }

    /// <summary>Valor sempre positivo; o sinal é dado pelo Tipo.</summary>
    public decimal Valor { get; set; }

    public DateOnly Data { get; set; }
    public required string Descricao { get; set; }

    public int CategoriaId { get; set; }
    public Categoria? Categoria { get; set; }

    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
