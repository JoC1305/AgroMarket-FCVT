using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Gastos.EliminarGasto;

public sealed class EliminarGastoCommandHandler(IRepositorioGasto gastos, IUnidadDeTrabajo uow) : ICommandHandler<EliminarGastoCommand>
{
    public async Task<Result> Handle(EliminarGastoCommand command, CancellationToken cancellationToken = default)
    {
        var gasto = await gastos.ObtenerPorIdAsync(command.Id, cancellationToken);
        if (gasto is null) return Result.Fallo(new Error("Gasto.NoEncontrado", "El gasto indicado no existe."));

        gastos.Eliminar(gasto);
        await uow.GuardarCambiosAsync(cancellationToken);
        return Result.Exito();
    }
}
