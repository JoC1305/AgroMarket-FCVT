using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Proveedores.ActualizarProveedor;

public sealed class ActualizarProveedorCommandHandler(IRepositorioProveedor repositorio, IUnidadDeTrabajo uow) : ICommandHandler<ActualizarProveedorCommand>
{
    public async Task<Result> Handle(ActualizarProveedorCommand c, CancellationToken ct = default)
    {
        var proveedor = await repositorio.ObtenerPorIdAsync(c.Id, ct);
        if (proveedor is null) return Result.Fallo(new Error("Proveedor.NoEncontrado", "El proveedor indicado no existe."));
        if (!string.IsNullOrWhiteSpace(c.Ruc) && await repositorio.ExisteOtroConRucAsync(c.Ruc, c.Id, ct))
        {
            return Result.Fallo(new Error("Proveedor.RucDuplicado", "Ya existe un proveedor con ese RUC."));
        }

        try
        {
            proveedor.Actualizar(c.Nombre, c.Telefono, c.Correo, c.Ruc, c.Suministros);
            if (c.Activo == true) proveedor.Activar();
            if (c.Activo == false) proveedor.Desactivar();
            await uow.GuardarCambiosAsync(ct);
            return Result.Exito();
        }
        catch (ArgumentException e)
        {
            return Result.Fallo(new Error("Proveedor.DatosInvalidos", e.Message));
        }
    }
}
