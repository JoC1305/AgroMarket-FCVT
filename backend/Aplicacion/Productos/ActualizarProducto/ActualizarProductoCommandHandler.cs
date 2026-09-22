using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Productos.ActualizarProducto;

public sealed class ActualizarProductoCommandHandler : ICommandHandler<ActualizarProductoCommand>
{
    private readonly IRepositorioCategoria repositorioCategoria;
    private readonly IRepositorioProducto repositorioProducto;
    private readonly IUnidadDeTrabajo unidadDeTrabajo;

    public ActualizarProductoCommandHandler(
        IRepositorioProducto repositorioProducto,
        IRepositorioCategoria repositorioCategoria,
        IUnidadDeTrabajo unidadDeTrabajo
    )
    {
        this.repositorioProducto = repositorioProducto;
        this.repositorioCategoria = repositorioCategoria;
        this.unidadDeTrabajo = unidadDeTrabajo;
    }

    public async Task<Result> Handle(ActualizarProductoCommand command, CancellationToken cancellationToken = default)
    {
        var producto = await repositorioProducto.ObtenerPorIdAsync(command.Id, cancellationToken);
        if (producto is null)
        {
            return Result.Fallo(new Error("Producto.NoEncontrado", "El producto indicado no existe."));
        }

        if (await repositorioProducto.ExisteOtroConCodigoBarrasAsync(command.CodigoBarras, command.Id, cancellationToken))
        {
            return Result.Fallo(new Error("Producto.CodigoDuplicado", "Ya existe un producto con ese codigo de barras."));
        }

        if (await repositorioCategoria.ObtenerPorIdAsync(command.IdCategoria, cancellationToken) is null)
        {
            return Result.Fallo(new Error("Categoria.NoEncontrada", "La categoria indicada no existe."));
        }

        try
        {
            producto.Actualizar(
                command.CodigoBarras,
                command.Nombre,
                command.PrecioCompra,
                command.PrecioVenta,
                command.IdCategoria,
                command.Descripcion,
                command.StockMinimo,
                command.Activo
            );
            await unidadDeTrabajo.GuardarCambiosAsync(cancellationToken);

            return Result.Exito();
        }
        catch (ArgumentException ex)
        {
            return Result.Fallo(new Error("Producto.DatosInvalidos", ex.Message));
        }
        catch (InvalidOperationException ex)
        {
            return Result.Fallo(new Error("Producto.OperacionInvalida", ex.Message));
        }
    }
}
