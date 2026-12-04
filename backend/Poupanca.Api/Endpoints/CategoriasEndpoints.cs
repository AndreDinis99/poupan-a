using Microsoft.EntityFrameworkCore;
using Poupanca.Api.Data;
using Poupanca.Api.Dtos;
using Poupanca.Api.Models;

namespace Poupanca.Api.Endpoints;

public static class CategoriasEndpoints
{
    public static RouteGroupBuilder MapCategorias(this RouteGroupBuilder api)
    {
        api.MapGet("/categorias", async (TipoMovimento? tipo, AppDbContext db) =>
        {
            var query = db.Categorias.AsNoTracking();
            if (tipo is not null)
                query = query.Where(c => c.Tipo == tipo);

            return await query
                .OrderBy(c => c.Tipo).ThenBy(c => c.Id)
                .Select(c => new CategoriaResposta(c.Id, c.Nome, c.Tipo))
                .ToListAsync();
        });

        return api;
    }
}
