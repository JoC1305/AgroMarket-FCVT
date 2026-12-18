using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Clientes;

namespace Aplicacion.Clientes.CrearCliente;

/// <summary>CU-09 Gestionar clientes / CU-08 vendedor: Registrar cliente.</summary>
public sealed class CrearClienteCommandHandler(IRepositorioCliente repositorio, IUnidadDeTrabajo uow) : ICommandHandler<CrearClienteCommand, Guid>
{
    public async Task<Result<Guid>> Handle(CrearClienteCommand command, CancellationToken cancellationToken = default)
    {
        if (!string.IsNullOrWhiteSpace(command.Cedula) && await repositorio.ExisteOtroConCedulaAsync(command.Cedula, null, cancellationToken))
        {
            return Result<Guid>.Fallo(ErroresCliente.CedulaDuplicada);
        }

        try
        {
            var cliente = Cliente.Crear(command.Cedula, command.Nombre, command.Telefono, command.Correo);
            await repositorio.AgregarAsync(cliente, cancellationToken);
            await uow.GuardarCambiosAsync(cancellationToken);
            return Result<Guid>.Exito(cliente.Id);
        }
        catch (ArgumentException ex)
        {
            return Result<Guid>.Fallo(ErroresCliente.DatosInvalidos(ex.Message));
        }
    }
}
