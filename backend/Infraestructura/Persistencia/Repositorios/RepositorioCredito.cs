using Aplicacion.Abstracciones.Persistencia;
using Dominio.Entidades.Creditos;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistencia.Repositorios;

public sealed class RepositorioCredito : IRepositorioCredito
{
    private readonly ContextoDb contextoDb;

    public RepositorioCredito(ContextoDb contextoDb)
    {
        this.contextoDb = contextoDb;
    }

    public async Task AgregarAsync(Credito credito, CancellationToken cancellationToken = default)
    {
        await contextoDb.Creditos.AddAsync(credito, cancellationToken);
    }

    public Task<Credito?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return contextoDb.Creditos.Include(credito => credito.Pagos).FirstOrDefaultAsync(credito => credito.Id == id, cancellationToken);
    }

    public async Task<IReadOnlyCollection<Credito>> ObtenerTodosAsync(CancellationToken cancellationToken = default)
    {
        return await contextoDb.Creditos
            .AsNoTracking()
            .Include(credito => credito.Pagos)
            .OrderByDescending(credito => credito.FechaApertura)
            .ToArrayAsync(cancellationToken);
    }

    public Task<bool> ExisteParaVentaAsync(Guid ventaId, CancellationToken cancellationToken = default)
    {
        return contextoDb.Creditos.AnyAsync(credito => credito.VentaId == ventaId, cancellationToken);
    }
}
