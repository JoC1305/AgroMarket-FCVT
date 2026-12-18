using Dominio.Entidades.Proveedores;

namespace Aplicacion.Abstracciones.Persistencia;

public interface IRepositorioProveedor
{
    Task AgregarAsync(Proveedor proveedor, CancellationToken cancellationToken = default);

    Task<Proveedor?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default);

    Task<IReadOnlyCollection<Proveedor>> ObtenerTodosAsync(bool incluirInactivos, CancellationToken cancellationToken = default);

    Task<bool> ExisteOtroConRucAsync(string ruc, Guid? excluirId, CancellationToken cancellationToken = default);

    Task<bool> TieneComprasAsync(Guid proveedorId, CancellationToken cancellationToken = default);

    void Eliminar(Proveedor proveedor);
}
