using Aplicacion.Abstracciones.Persistencia;
using Dominio.Entidades.Compras;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistencia.Repositorios;

public sealed class RepositorioPedido(ContextoDb contextoDb) : IRepositorioPedido
{
    public Task AgregarAsync(Pedido pedido, CancellationToken cancellationToken = default) => contextoDb.Pedidos.AddAsync(pedido, cancellationToken).AsTask();
    public Task<Pedido?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default) => contextoDb.Pedidos.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
    public async Task<IReadOnlyCollection<Pedido>> ObtenerTodosAsync(Guid? proveedorId, CancellationToken cancellationToken = default) => await contextoDb.Pedidos.AsNoTracking().Where(x => !proveedorId.HasValue || x.ProveedorId == proveedorId).OrderByDescending(x => x.FechaCreacion).ToArrayAsync(cancellationToken);
}
