using Microsoft.EntityFrameworkCore;
using Poupanca.Api.Data;
using Poupanca.Api.Dtos;
using Poupanca.Api.Models;

namespace Poupanca.Api.Endpoints;

public static class ResumoEndpoints
{
    public static RouteGroupBuilder MapResumo(this RouteGroupBuilder api)
    {
        api.MapGet("/resumo", async (int? ano, int? mes, AppDbContext db) =>
        {
            var hoje = DateOnly.FromDateTime(DateTime.Today);
            var a = ano ?? hoje.Year;
            var m = mes ?? hoje.Month;
            if (m is < 1 or > 12)
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    ["mes"] = ["O mês tem de estar entre 1 e 12."]
                });

            var inicio = new DateOnly(a, m, 1);
            var fim = inicio.AddMonths(1);

            // O valor é guardado como TEXT no SQLite, por isso as somas são feitas em memória
            // (volume de dados pessoal, pequeno).
            var todos = await db.Movimentos.AsNoTracking()
                .Select(x => new { x.Tipo, x.Valor, x.Data, Categoria = x.Categoria!.Nome })
                .ToListAsync();

            var doMes = todos.Where(x => x.Data >= inicio && x.Data < fim).ToList();

            Totais Calcular(IEnumerable<(TipoMovimento Tipo, decimal Valor)> itens)
            {
                var lista = itens.ToList();
                var receitas = lista.Where(i => i.Tipo == TipoMovimento.Receita).Sum(i => i.Valor);
                var despesas = lista.Where(i => i.Tipo == TipoMovimento.Despesa).Sum(i => i.Valor);
                return new Totais(receitas, despesas, receitas - despesas);
            }

            var total = Calcular(todos.Select(x => (x.Tipo, x.Valor)));
            var mensal = Calcular(doMes.Select(x => (x.Tipo, x.Valor)));

            var porCategoria = doMes
                .GroupBy(x => new { x.Categoria, x.Tipo })
                .Select(g => new TotalCategoria(g.Key.Categoria, g.Key.Tipo, g.Sum(x => x.Valor)))
                .OrderBy(c => c.Tipo == TipoMovimento.Receita ? 0 : 1)
                .ThenByDescending(c => c.Total)
                .ToList();

            return Results.Ok(new ResumoResposta(
                total,
                new ResumoMensal(a, m, mensal.TotalReceitas, mensal.TotalDespesas, mensal.Saldo, porCategoria)));
        });

        return api;
    }
}
