using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Inventario;
namespace Aplicacion.Compras.EliminarCompra;
public sealed class EliminarCompraCommandHandler(IRepositorioCompra compras, IRepositorioProducto productos, IRepositorioMovimientoInventario movimientos, IUnidadDeTrabajo uow) : ICommandHandler<EliminarCompraCommand>
{
    public async Task<Result> Handle(EliminarCompraCommand command, CancellationToken cancellationToken = default)
    {
        var compra = await compras.ObtenerPorIdAsync(command.Id, cancellationToken);
        if (compra is null) return Result.Fallo(new Error("Compra.NoEncontrada", "La compra indicada no existe."));
        try
        {
            foreach (var detalle in compra.Detalles)
            {
                var producto = await productos.ObtenerPorIdAsync(detalle.ProductoId, cancellationToken);
                if (producto is null) return Result.Fallo(new Error("Producto.NoEncontrado", "Un producto de la compra ya no existe."));
                producto.DisminuirStock(detalle.Cantidad);
                await movimientos.AgregarAsync(MovimientoInventario.CrearSalida(producto.Id, detalle.Cantidad, $"Anulacion de compra {compra.Id}"), cancellationToken);
            }
            compra.Anular();
            await uow.GuardarCambiosAsync(cancellationToken);
            return Result.Exito();
        }
        catch (InvalidOperationException ex) { return Result.Fallo(new Error("Compra.OperacionInvalida", ex.Message)); }
    }
}
