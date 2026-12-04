using Poupanca.Api.Models;

namespace Poupanca.Api.Dtos;

public record MovimentoPedido(TipoMovimento Tipo, decimal Valor, DateOnly Data, string? Descricao, int CategoriaId);

public record MovimentoResposta(int Id, TipoMovimento Tipo, decimal Valor, DateOnly Data, string Descricao, int CategoriaId, string Categoria);

public record CategoriaResposta(int Id, string Nome, TipoMovimento Tipo);

public record Totais(decimal TotalReceitas, decimal TotalDespesas, decimal Saldo);

public record TotalCategoria(string Categoria, TipoMovimento Tipo, decimal Total);

public record ResumoMensal(int Ano, int Mes, decimal TotalReceitas, decimal TotalDespesas, decimal Saldo, List<TotalCategoria> PorCategoria);

public record ResumoResposta(Totais Total, ResumoMensal Mensal);
