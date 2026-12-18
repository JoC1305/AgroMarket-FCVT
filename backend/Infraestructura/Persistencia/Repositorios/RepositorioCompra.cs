using Aplicacion.Abstracciones.Persistencia;
using Dominio.Entidades.Compras;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistencia.Repositorios;

public sealed class RepositorioCompra : IRepositorioCompra
{
    private readonly ContextoDb contextoDb;

    public RepositorioCompra(ContextoDb contextoDb)
    {
        this.contextoDb = contextoDb;
    }

    public async Task AgregarAsync(Compra compra, CancellationToken cancellationToken = default)
    {
        await contextoDb.Compras.AddAsync(compra, cancellationToken);
    }

    public Task<Compra?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return contextoDb.Compras.Include(compra => compra.Detalles).FirstOrDefaultAsync(compra => compra.Id == id, cancellationToken);
    }

    public async Task<IReadOnlyCollection<Compra>> ObtenerTodasAsync(Guid? proveedorId, bool incluirCanceladas, CancellationToken cancellationToken = default)
    {
        return await contextoDb.Compras.AsNoTracking().Include(x => x.Detalles)
            .Where(x => (!proveedorId.HasValue || x.ProveedorId == proveedorId) && (incluirCanceladas || x.Estado != EstadoCompra.Cancelado))
            .OrderByDescending(x => x.Fecha).ToArrayAsync(cancellationToken);
    }
}
