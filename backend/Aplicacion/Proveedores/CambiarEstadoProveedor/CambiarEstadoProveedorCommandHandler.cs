using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Proveedores.CambiarEstadoProveedor;

public sealed class CambiarEstadoProveedorCommandHandler(IRepositorioProveedor repositorio, IUnidadDeTrabajo uow) : ICommandHandler<CambiarEstadoProveedorCommand>
{
    public async Task<Result> Handle(CambiarEstadoProveedorCommand c, CancellationToken ct = default)
    {
        var proveedor = await repositorio.ObtenerPorIdAsync(c.Id, ct);
        if (proveedor is null) return Result.Fallo(new Error("Proveedor.NoEncontrado", "El proveedor indicado no existe."));

        if (c.Activo) proveedor.Activar();
        else proveedor.Desactivar();

        await uow.GuardarCambiosAsync(ct);
        return Result.Exito();
    }
}
