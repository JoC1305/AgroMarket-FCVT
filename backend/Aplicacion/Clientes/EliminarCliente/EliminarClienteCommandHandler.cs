using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Clientes.EliminarCliente;

/// <summary>Elimina un cliente solo si no tiene ventas ni creditos asociados.</summary>
public sealed class EliminarClienteCommandHandler(IRepositorioCliente repositorio, IUnidadDeTrabajo uow) : ICommandHandler<EliminarClienteCommand>
{
    public async Task<Result> Handle(EliminarClienteCommand command, CancellationToken cancellationToken = default)
    {
        var cliente = await repositorio.ObtenerPorIdAsync(command.Id, cancellationToken);
        if (cliente is null) return Result.Fallo(ErroresCliente.NoEncontrado);
        if (await repositorio.TieneMovimientosAsync(cliente.Id, cancellationToken)) return Result.Fallo(ErroresCliente.TieneMovimientos);

        repositorio.Eliminar(cliente);
        await uow.GuardarCambiosAsync(cancellationToken);
        return Result.Exito();
    }
}
