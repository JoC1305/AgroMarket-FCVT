using Aplicacion.Abstracciones.Persistencia;
using Dominio.Entidades.Ventas;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistencia.Repositorios;

public sealed class RepositorioVenta : IRepositorioVenta
{
    private readonly ContextoDb contextoDb;

    public RepositorioVenta(ContextoDb contextoDb)
    {
        this.contextoDb = contextoDb;
    }

    public async Task AgregarAsync(Venta venta, CancellationToken cancellationToken = default)
    {
        await contextoDb.Ventas.AddAsync(venta, cancellationToken);
    }

    public Task<Venta?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return contextoDb.Ventas.Include(venta => venta.Detalles).FirstOrDefaultAsync(venta => venta.Id == id, cancellationToken);
    }

    public async Task<IReadOnlyCollection<Venta>> ObtenerTodasAsync(Guid? usuarioId, bool incluirCanceladas, CancellationToken cancellationToken = default)
    {
        return await contextoDb.Ventas.AsNoTracking().Include(x => x.Detalles).Where(x => (!usuarioId.HasValue || x.UsuarioId == usuarioId) && (incluirCanceladas || x.Estado != EstadoVenta.Cancelada)).OrderByDescending(x => x.Fecha).ToArrayAsync(cancellationToken);
    }
}
