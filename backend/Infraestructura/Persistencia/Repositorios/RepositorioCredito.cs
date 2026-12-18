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

    public Task<Credito?> ObtenerPorVentaAsync(Guid ventaId, CancellationToken cancellationToken = default)
    {
        return contextoDb.Creditos.Include(credito => credito.Pagos).FirstOrDefaultAsync(credito => credito.VentaId == ventaId, cancellationToken);
    }

    public async Task<IReadOnlyCollection<Credito>> ObtenerTodosAsync(CancellationToken cancellationToken = default)
    {
        // Con seguimiento de cambios para poder marcar como vencidos los creditos atrasados al consultarlos.
        return await contextoDb.Creditos
            .Include(credito => credito.Pagos)
            .OrderByDescending(credito => credito.FechaApertura)
            .ToArrayAsync(cancellationToken);
    }

    public async Task<IReadOnlyCollection<Credito>> ObtenerPorClienteAsync(Guid clienteId, CancellationToken cancellationToken = default)
    {
        return await contextoDb.Creditos
            .AsNoTracking()
            .Include(credito => credito.Pagos)
            .Where(credito => credito.ClienteId == clienteId)
            .OrderByDescending(credito => credito.FechaApertura)
            .ToArrayAsync(cancellationToken);
    }

    public Task<bool> ExisteParaVentaAsync(Guid ventaId, CancellationToken cancellationToken = default)
    {
        return contextoDb.Creditos.AnyAsync(credito => credito.VentaId == ventaId, cancellationToken);
    }

    public void Eliminar(Credito credito)
    {
        contextoDb.Creditos.Remove(credito);
    }
}
