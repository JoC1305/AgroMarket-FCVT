using Aplicacion.Abstracciones.Persistencia;
using Dominio.Entidades.Gastos;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistencia.Repositorios;

public sealed class RepositorioGasto(ContextoDb contextoDb) : IRepositorioGasto
{
    public async Task AgregarAsync(Gasto gasto, CancellationToken cancellationToken = default) =>
        await contextoDb.Gastos.AddAsync(gasto, cancellationToken);

    public Task<Gasto?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        contextoDb.Gastos.FirstOrDefaultAsync(g => g.Id == id, cancellationToken);

    public async Task<IReadOnlyCollection<Gasto>> ObtenerTodosAsync(DateTime? desde, DateTime? hasta, CancellationToken cancellationToken = default) =>
        await contextoDb.Gastos.AsNoTracking()
            .Where(g => (!desde.HasValue || g.Fecha >= desde) && (!hasta.HasValue || g.Fecha <= hasta))
            .OrderByDescending(g => g.Fecha)
            .ToArrayAsync(cancellationToken);

    public void Eliminar(Gasto gasto) => contextoDb.Gastos.Remove(gasto);
}
