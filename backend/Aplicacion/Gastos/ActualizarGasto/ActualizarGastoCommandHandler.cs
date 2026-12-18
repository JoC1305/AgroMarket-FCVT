using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Gastos.ActualizarGasto;

public sealed class ActualizarGastoCommandHandler(IRepositorioGasto gastos, IUnidadDeTrabajo uow) : ICommandHandler<ActualizarGastoCommand>
{
    public async Task<Result> Handle(ActualizarGastoCommand command, CancellationToken cancellationToken = default)
    {
        var gasto = await gastos.ObtenerPorIdAsync(command.Id, cancellationToken);
        if (gasto is null) return Result.Fallo(new Error("Gasto.NoEncontrado", "El gasto indicado no existe."));

        try
        {
            gasto.Actualizar(command.Descripcion, command.Monto, command.Categoria, command.Fecha);
            await uow.GuardarCambiosAsync(cancellationToken);
            return Result.Exito();
        }
        catch (ArgumentException ex)
        {
            return Result.Fallo(new Error("Gasto.DatosInvalidos", ex.Message));
        }
    }
}
