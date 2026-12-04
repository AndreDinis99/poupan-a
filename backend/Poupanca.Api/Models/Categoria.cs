namespace Poupanca.Api.Models;

public class Categoria
{
    public int Id { get; set; }
    public required string Nome { get; set; }
    public TipoMovimento Tipo { get; set; }

    public List<Movimento> Movimentos { get; set; } = [];
}
