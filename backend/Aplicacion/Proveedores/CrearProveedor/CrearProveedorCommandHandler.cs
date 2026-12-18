using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Proveedores;

namespace Aplicacion.Proveedores.CrearProveedor;

/// <summary>CU-08 Gestionar proveedores: registro.</summary>
public sealed class CrearProveedorCommandHandler(IRepositorioProveedor repositorio, IUnidadDeTrabajo uow) : ICommandHandler<CrearProveedorCommand, Guid>
{
    public async Task<Result<Guid>> Handle(CrearProveedorCommand c, CancellationToken ct = default)
    {
        if (!string.IsNullOrWhiteSpace(c.Ruc) && await repositorio.ExisteOtroConRucAsync(c.Ruc, null, ct))
        {
            return Result<Guid>.Fallo(new Error("Proveedor.RucDuplicado", "Ya existe un proveedor con ese RUC."));
        }

        try
        {
            var proveedor = Proveedor.Crear(c.Nombre, c.Telefono, c.Correo, c.Ruc, c.Suministros);
            await repositorio.AgregarAsync(proveedor, ct);
            await uow.GuardarCambiosAsync(ct);
            return Result<Guid>.Exito(proveedor.Id);
        }
        catch (ArgumentException e)
        {
            return Result<Guid>.Fallo(new Error("Proveedor.DatosInvalidos", e.Message));
        }
    }
}
