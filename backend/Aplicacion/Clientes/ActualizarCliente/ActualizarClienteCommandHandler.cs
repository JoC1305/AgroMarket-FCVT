using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Clientes.ActualizarCliente;

public sealed class ActualizarClienteCommandHandler(IRepositorioCliente repositorio, IUnidadDeTrabajo uow) : ICommandHandler<ActualizarClienteCommand>
{
    public async Task<Result> Handle(ActualizarClienteCommand command, CancellationToken cancellationToken = default)
    {
        var cliente = await repositorio.ObtenerPorIdAsync(command.Id, cancellationToken);
        if (cliente is null) return Result.Fallo(ErroresCliente.NoEncontrado);
        if (!string.IsNullOrWhiteSpace(command.Cedula) && await repositorio.ExisteOtroConCedulaAsync(command.Cedula, command.Id, cancellationToken))
        {
            return Result.Fallo(ErroresCliente.CedulaDuplicada);
        }

        try
        {
            cliente.Actualizar(command.Cedula, command.Nombre, command.Telefono, command.Correo);
            await uow.GuardarCambiosAsync(cancellationToken);
            return Result.Exito();
        }
        catch (ArgumentException ex)
        {
            return Result.Fallo(ErroresCliente.DatosInvalidos(ex.Message));
        }
    }
}
