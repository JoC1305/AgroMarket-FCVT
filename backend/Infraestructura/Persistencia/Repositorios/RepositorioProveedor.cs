using Aplicacion.Abstracciones.Persistencia;
using Dominio.Entidades.Proveedores;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistencia.Repositorios;

public sealed class RepositorioProveedor(ContextoDb contextoDb) : IRepositorioProveedor
{
    public Task AgregarAsync(Proveedor proveedor, CancellationToken cancellationToken = default) =>
        contextoDb.Proveedores.AddAsync(proveedor, cancellationToken).AsTask();

    public Task<Proveedor?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        contextoDb.Proveedores.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

    public async Task<IReadOnlyCollection<Proveedor>> ObtenerTodosAsync(bool incluirInactivos, CancellationToken cancellationToken = default) =>
        await contextoDb.Proveedores.AsNoTracking().Where(x => incluirInactivos || x.Activo).OrderBy(x => x.Nombre).ToArrayAsync(cancellationToken);

    public Task<bool> ExisteOtroConRucAsync(string ruc, Guid? excluirId, CancellationToken cancellationToken = default)
    {
        var valor = ruc.Trim();
        return contextoDb.Proveedores.AnyAsync(x => x.Ruc == valor && (!excluirId.HasValue || x.Id != excluirId), cancellationToken);
    }

    public Task<bool> TieneComprasAsync(Guid proveedorId, CancellationToken cancellationToken = default) =>
        contextoDb.Compras.AnyAsync(x => x.ProveedorId == proveedorId, cancellationToken);

    public void Eliminar(Proveedor proveedor) => contextoDb.Proveedores.Remove(proveedor);
}
