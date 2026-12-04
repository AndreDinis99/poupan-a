using Microsoft.EntityFrameworkCore;
using Poupanca.Api.Data;
using Poupanca.Api.Dtos;
using Poupanca.Api.Models;

namespace Poupanca.Api.Endpoints;

public static class MovimentosEndpoints
{
    public static RouteGroupBuilder MapMovimentos(this RouteGroupBuilder api)
    {
        var grupo = api.MapGroup("/movimentos");

        grupo.MapGet("/", async (int? ano, int? mes, TipoMovimento? tipo, AppDbContext db) =>
        {
            var query = db.Movimentos.AsNoTracking().Include(m => m.Categoria).AsQueryable();

            if (ano is not null && mes is not null)
            {
                if (mes is < 1 or > 12)
                    return Results.ValidationProblem(new Dictionary<string, string[]>
                    {
                        ["mes"] = ["O mês tem de estar entre 1 e 12."]
                    });

                var inicio = new DateOnly(ano.Value, mes.Value, 1);
                var fim = inicio.AddMonths(1);
                query = query.Where(m => m.Data >= inicio && m.Data < fim);
            }

            if (tipo is not null)
                query = query.Where(m => m.Tipo == tipo);

            var lista = await query
                .OrderByDescending(m => m.Data).ThenByDescending(m => m.Id)
                .ToListAsync();

            return Results.Ok(lista.Select(ParaResposta));
        });

        grupo.MapGet("/{id:int}", async (int id, AppDbContext db) =>
        {
            var m = await db.Movimentos.AsNoTracking().Include(x => x.Categoria)
                .FirstOrDefaultAsync(x => x.Id == id);
            return m is null ? Results.NotFound() : Results.Ok(ParaResposta(m));
        });

        grupo.MapPost("/", async (MovimentoPedido pedido, AppDbContext db) =>
        {
            var erros = await Validar(pedido, db);
            if (erros.Count > 0) return Results.ValidationProblem(erros);

            var m = new Movimento
            {
                Tipo = pedido.Tipo,
                Valor = pedido.Valor,
                Data = pedido.Data,
                Descricao = pedido.Descricao!.Trim(),
                CategoriaId = pedido.CategoriaId
            };
            db.Movimentos.Add(m);
            await db.SaveChangesAsync();
            await db.Entry(m).Reference(x => x.Categoria).LoadAsync();

            return Results.Created($"/api/movimentos/{m.Id}", ParaResposta(m));
        });

        grupo.MapPut("/{id:int}", async (int id, MovimentoPedido pedido, AppDbContext db) =>
        {
            var m = await db.Movimentos.FindAsync(id);
            if (m is null) return Results.NotFound();

            var erros = await Validar(pedido, db);
            if (erros.Count > 0) return Results.ValidationProblem(erros);

            m.Tipo = pedido.Tipo;
            m.Valor = pedido.Valor;
            m.Data = pedido.Data;
            m.Descricao = pedido.Descricao!.Trim();
            m.CategoriaId = pedido.CategoriaId;
            await db.SaveChangesAsync();
            await db.Entry(m).Reference(x => x.Categoria).LoadAsync();

            return Results.Ok(ParaResposta(m));
        });

        grupo.MapDelete("/{id:int}", async (int id, AppDbContext db) =>
        {
            var apagados = await db.Movimentos.Where(m => m.Id == id).ExecuteDeleteAsync();
            return apagados == 0 ? Results.NotFound() : Results.NoContent();
        });

        return api;
    }

    private static MovimentoResposta ParaResposta(Movimento m) =>
        new(m.Id, m.Tipo, m.Valor, m.Data, m.Descricao, m.CategoriaId, m.Categoria?.Nome ?? "");

    private static async Task<Dictionary<string, string[]>> Validar(MovimentoPedido p, AppDbContext db)
    {
        var erros = new Dictionary<string, string[]>();

        if (!Enum.IsDefined(p.Tipo))
            erros["tipo"] = ["Indique se é uma despesa ou uma receita."];

        if (p.Valor <= 0)
            erros["valor"] = ["O valor tem de ser superior a zero."];
        else if (decimal.Round(p.Valor, 2) != p.Valor)
            erros["valor"] = ["O valor só pode ter até duas casas decimais."];

        if (p.Data == default)
            erros["data"] = ["Indique uma data válida."];

        if (string.IsNullOrWhiteSpace(p.Descricao))
            erros["descricao"] = ["A descrição é obrigatória."];
        else if (p.Descricao.Trim().Length > 500)
            erros["descricao"] = ["A descrição não pode ter mais de 500 caracteres."];

        var categoria = await db.Categorias.AsNoTracking().FirstOrDefaultAsync(c => c.Id == p.CategoriaId);
        if (categoria is null)
            erros["categoriaId"] = ["Escolha uma categoria."];
        else if (categoria.Tipo != p.Tipo)
            erros["categoriaId"] = ["A categoria escolhida não corresponde ao tipo de movimento."];

        return erros;
    }
}
