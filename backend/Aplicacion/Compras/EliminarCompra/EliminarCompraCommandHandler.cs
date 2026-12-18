using Aplicacion.Compras.CambiarEstadoCompra;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Compras;

namespace Aplicacion.Compras.EliminarCompra;

/// <summary>
/// Las compras no se borran fisicamente: eliminar equivale a cancelarla,
/// revirtiendo el inventario si ya habia sido entregada.
/// </summary>
public sealed class EliminarCompraCommandHandler(ICommandHandler<CambiarEstadoCompraCommand> cambiarEstado) : ICommandHandler<EliminarCompraCommand>
{
    public Task<Result> Handle(EliminarCompraCommand command, CancellationToken cancellationToken = default)
    {
        return cambiarEstado.Handle(new CambiarEstadoCompraCommand(command.Id, EstadoCompra.Cancelado), cancellationToken);
    }
}
