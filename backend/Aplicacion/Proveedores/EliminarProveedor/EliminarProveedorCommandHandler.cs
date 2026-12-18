using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Proveedores.EliminarProveedor;

/// <summary>Elimina un proveedor sin compras; si ya tiene compras se debe desactivar.</summary>
public sealed class EliminarProveedorCommandHandler(IRepositorioProveedor repositorio, IUnidadDeTrabajo uow) : ICommandHandler<EliminarProveedorCommand>
{
    public async Task<Result> Handle(EliminarProveedorCommand c, CancellationToken ct = default)
    {
        var proveedor = await repositorio.ObtenerPorIdAsync(c.Id, ct);
        if (proveedor is null) return Result.Fallo(new Error("Proveedor.NoEncontrado", "El proveedor indicado no existe."));
        if (await repositorio.TieneComprasAsync(c.Id, ct))
        {
            return Result.Fallo(new Error("Proveedor.TieneCompras", "El proveedor tiene compras registradas; puede desactivarlo en lugar de eliminarlo."));
        }

        repositorio.Eliminar(proveedor);
        await uow.GuardarCambiosAsync(ct);
        return Result.Exito();
    }
}
