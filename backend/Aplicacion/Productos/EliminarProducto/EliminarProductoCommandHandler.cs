using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Productos.EliminarProducto;

public sealed class EliminarProductoCommandHandler : ICommandHandler<EliminarProductoCommand>
{
    private readonly IRepositorioProducto repositorioProducto;
    private readonly IUnidadDeTrabajo unidadDeTrabajo;

    public EliminarProductoCommandHandler(IRepositorioProducto repositorioProducto, IUnidadDeTrabajo unidadDeTrabajo)
    {
        this.repositorioProducto = repositorioProducto;
        this.unidadDeTrabajo = unidadDeTrabajo;
    }

    public async Task<Result> Handle(EliminarProductoCommand command, CancellationToken cancellationToken = default)
    {
        var producto = await repositorioProducto.ObtenerPorIdAsync(command.Id, cancellationToken);
        if (producto is null)
        {
            return Result.Fallo(new Error("Producto.NoEncontrado", "El producto indicado no existe."));
        }

        producto.Desactivar();
        await unidadDeTrabajo.GuardarCambiosAsync(cancellationToken);

        return Result.Exito();
    }
}
