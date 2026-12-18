using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Clientes.CambiarBloqueoCliente;

public sealed class CambiarBloqueoClienteCommandHandler(IRepositorioCliente repositorio, IUnidadDeTrabajo uow) : ICommandHandler<CambiarBloqueoClienteCommand>
{
    public async Task<Result> Handle(CambiarBloqueoClienteCommand command, CancellationToken cancellationToken = default)
    {
        var cliente = await repositorio.ObtenerPorIdAsync(command.Id, cancellationToken);
        if (cliente is null) return Result.Fallo(ErroresCliente.NoEncontrado);

        if (command.Bloqueado) cliente.Bloquear();
        else cliente.Desbloquear();

        await uow.GuardarCambiosAsync(cancellationToken);
        return Result.Exito();
    }
}
