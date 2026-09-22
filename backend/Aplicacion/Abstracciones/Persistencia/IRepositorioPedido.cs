using Dominio.Entidades.Compras;

namespace Aplicacion.Abstracciones.Persistencia;

public interface IRepositorioPedido
{
    Task AgregarAsync(Pedido pedido, CancellationToken cancellationToken = default);
    Task<Pedido?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyCollection<Pedido>> ObtenerTodosAsync(Guid? proveedorId, CancellationToken cancellationToken = default);
}
